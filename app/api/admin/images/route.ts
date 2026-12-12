import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import sharp from "sharp";
import { failure, payload, requireAdmin, requireOrigin } from "@/lib/blog-auth";
import { Problem, write } from "@/lib/blog-storage";

export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    requireOrigin(request);
    await requireAdmin(request);
    const source = await payload(request, 4000000);
    let webp: Buffer;
    try {
      const image = sharp(source, { limitInputPixels: 40000000, failOn: "warning" });
      const info = await image.metadata();
      if (!["jpeg", "webp", "png"].includes(info.format || "") || (info.pages ?? 1) > 1) throw new Error();
      webp = await image.rotate().resize(2048, 2048, { fit: "inside", withoutEnlargement: true }).webp({ quality: 84 }).toBuffer();
      if (webp.length > 4000000) throw new Error();
    } catch {
      throw new Problem("Usa una foto JPG, PNG o WebP válida de hasta 40 megapíxeles.", 415);
    }
    const key = `media/${randomUUID()}.webp`;
    await write(key, webp);
    return NextResponse.json({ src: "/" + key });
  } catch (error) { return failure(error); }
}
