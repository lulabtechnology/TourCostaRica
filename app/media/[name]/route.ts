import type { NextRequest } from "next/server";
import { authorized } from "@/lib/blog-auth";
import { imagePath } from "@/lib/blog";
import { published } from "@/lib/blog-content";
import { read } from "@/lib/blog-storage";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest, { params }: { params: Promise<{ name: string }> }) {
  const src = "/media/" + (await params).name;
  const missing = () => new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  if (!imagePath.test(src)) return missing();
  const publicPhoto = (await published()).some(post => post.images.includes(src));
  if (!publicPhoto && !await authorized(request)) return missing();
  const image = await read(src.slice(1));
  if (!image) return missing();
  return new Response(new Uint8Array(image.bytes), { headers: {
    "Content-Type": "image/webp",
    "Content-Length": String(image.bytes.length),
    "Cache-Control": publicPhoto ? "public, max-age=300, s-maxage=900" : "private, no-store",
    ...(publicPhoto ? {} : { "X-Robots-Tag": "noindex" })
  } });
}
