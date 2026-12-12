import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { CONTACT_EMAIL } from "@/lib/content";
import { SITE_URL } from "@/lib/brand";
import { connected, digest, dropSession, Problem, readJson, saveJson } from "@/lib/blog-storage";

const secure = !!process.env.VERCEL || process.env.BLOG_LOCAL !== "1";
const cookie = secure ? "__Host-crtl" : "crtl-local";
const life = 60 * 60 * 8;
const verifier = process.env.BLOG_ADMIN_HASH || "";
const configured = connected && /^s1:[a-f0-9]{32}:[a-f0-9]{128}$/.test(verifier);
const flags = { path: "/", httpOnly: true, sameSite: "strict", secure } as const;

export function requireOrigin(req: NextRequest) {
  const origin = secure ? SITE_URL : req.nextUrl.origin;
  if (req.headers.get("origin") !== origin || req.headers.get("x-blog") !== "1") {
    throw new Problem("Origen de solicitud no válido.", 403);
  }
}
export async function payload(req: NextRequest, max: number) {
  if (!req.body || Number(req.headers.get("content-length")) > max) throw new Problem("Tamaño no válido.", 413);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > max) {
      await reader.cancel();
      throw new Problem("Archivo demasiado grande.", 413);
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks, length);
}
export async function json(req: NextRequest, max = 600000) {
  const data = await payload(req, max);
  try { return JSON.parse(data.toString("utf8")); }
  catch { throw new Problem("Datos no válidos."); }
}
export function failure(error: unknown) {
  if (error instanceof Problem) return NextResponse.json({ error: error.message }, { status: error.status });
  console.error("Blog request failed", error instanceof Error ? error.name : "Error");
  return NextResponse.json({ error: "No se pudo conectar al almacenamiento. Vuelve a intentarlo." }, { status: 503 });
}

export async function authorized(req: NextRequest) {
  const token = req.cookies.get(cookie)?.value ?? "";
  if (!configured || !/^[a-f0-9]{64}$/.test(token)) return false;
  const session = await readJson<{ until: number; key: string }>(`auth/sessions/${digest(token)}.json`);
  return !!session && session.value.until > Date.now() && session.value.key === digest(verifier);
}
export async function requireAdmin(req: NextRequest) {
  if (!(await authorized(req))) throw new Problem("Vuelve a iniciar sesión.", 401);
}
export async function signOut(req: NextRequest) {
  const token = req.cookies.get(cookie)?.value ?? "";
  if (/^[a-f0-9]{64}$/.test(token)) await dropSession(digest(token));
  const res = NextResponse.json({ ok: true });
  res.cookies.set(cookie, "", { ...flags, maxAge: 0 });
  return res;
}

export async function signIn(req: NextRequest) {
  if (!configured) throw new Problem("El acceso editorial no está configurado en este entorno.", 503);
  const input = await json(req, 2048);
  if (typeof input?.email !== "string" || typeof input?.password !== "string") throw new Problem("Datos incompletos.");
  const ip = req.headers.get("x-vercel-forwarded-for") || req.headers.get("x-real-ip") || "local";
  const key = `auth/attempts/${digest(ip.split(",")[0].trim())}.json`;
  const record = await readJson<{ until: number; count: number }>(key);
  const window = record && record.value.until > Date.now() ? record.value : { until: Date.now() + 900000, count: 0 };
  if (window.count >= 7) throw new Problem("Demasiados intentos. Espera 15 minutos.", 429);
  // Reserve a slot before the expensive password check, also across server instances.
  try { await saveJson(key, { ...window, count: window.count + 1 }, record?.etag, true); }
  catch (e) {
    if (e instanceof Problem && e.status === 409) throw new Problem("Espera un momento antes de reintentar.", 429);
    throw e;
  }
  const [, salt, encoded] = verifier.split(":");
  const result = await new Promise<Buffer>((resolve, reject) => scrypt(input.password, salt, 64,
    { N: 32768, r: 8, p: 3, maxmem: 67108864 }, (error, data) => error ? reject(error) : resolve(data)));
  if (!timingSafeEqual(result, Buffer.from(encoded, "hex")) || input.email.trim().toLowerCase() !== CONTACT_EMAIL.toLowerCase()) {
    throw new Problem("Correo o contraseña incorrectos.", 401);
  }
  const token = randomBytes(32).toString("hex");
  await saveJson(`auth/sessions/${digest(token)}.json`, { until: Date.now() + life * 1000, key: digest(verifier) }, undefined, true);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(cookie, token, { ...flags, maxAge: life });
  return res;
}
