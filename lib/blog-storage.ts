import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, head, put, del, BlobNotFoundError, BlobPreconditionFailedError } from "@vercel/blob";

export class Problem extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export function digest(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

const local = !process.env.VERCEL && process.env.BLOG_LOCAL === "1";
const root = path.join(process.cwd(), ".blog-data");
export const connected = local || !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

export async function read(key: string) {
  if (local) {
    try {
      const bytes = await readFile(path.join(root, key));
      return { bytes, etag: digest(bytes) };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }
  const file = await get(key, { access: "private", useCache: false });
  if (!file) return null;
  if (!file.stream) throw new Error("Missing blob response");
  return { bytes: Buffer.from(await new Response(file.stream).arrayBuffer()), etag: file.blob.etag };
}

export async function readJson<T>(key: string) {
  const data = await read(key);
  return data && { value: JSON.parse(data.bytes.toString("utf8")) as T, etag: data.etag };
}

export const conflict = () => new Problem("Hay una versión más reciente. Recarga la página antes de guardar.", 409);

// A compressed GET can return a weak ETag. Capture the storage ETag before
// reading uncached bytes so a concurrent change still fails the conditional PUT.
export async function readJsonForUpdate<T>(key: string) {
  if (local) return readJson<T>(key);
  let etag: string;
  try {
    etag = (await head(key)).etag;
  } catch (error) {
    if (error instanceof BlobNotFoundError) return null;
    throw error;
  }
  const data = await readJson<T>(key);
  if (!etag || !data) throw conflict();
  return { value: data.value, etag };
}

// An absent etag creates a new object. An existing etag requires a matching version.
export async function write(key: string, bytes: Buffer | string, etag?: string, temporary = false) {
  if (local) {
    const file = path.join(root, key);
    await mkdir(path.dirname(file), { recursive: true });
    if ((await read(key))?.etag !== etag) throw conflict();
    const tmp = file + "." + randomUUID();
    await writeFile(tmp, bytes);
    await rename(tmp, file);
    return;
  }
  try {
    await put(key, bytes, {
      access: "private", addRandomSuffix: false,
      contentType: key.endsWith(".webp") ? "image/webp" : "application/json",
      ...(etag ? { ifMatch: etag, allowOverwrite: true } : { allowOverwrite: false }),
      ...(temporary ? { ttlDays: 1 } : {})
    });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError || (error instanceof Error && /already exists/i.test(error.message))) throw conflict();
    throw error;
  }
}

export function saveJson(key: string, data: unknown, etag?: string, temporary = false) {
  return write(key, JSON.stringify(data), etag, temporary);
}

export async function dropSession(hash: string) {
  const key = `auth/sessions/${hash}.json`;
  if (local) {
    const { rm } = await import("node:fs/promises");
    await rm(path.join(root, key), { force: true });
  } else await del(key);
}
