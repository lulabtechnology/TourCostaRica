import { type NextRequest, NextResponse } from "next/server";
import { failure, json, requireAdmin, requireOrigin } from "@/lib/blog-auth";
import { article, getCatalog } from "@/lib/blog-content";
import { clean, edit } from "@/lib/blog-editor";
import { Problem } from "@/lib/blog-storage";

export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);
    const { entries } = await getCatalog();
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ entries });
    const entry = entries.find(item => item.id === id);
    if (!entry) throw new Problem("Artículo no encontrado.", 404);
    return NextResponse.json({ entry, post: await article(entry.draft) });
  } catch (error) { return failure(error); }
}
export async function POST(request: NextRequest) {
  try {
    requireOrigin(request);
    await requireAdmin(request);
    const input = await json(request);
    if (input?.operation === "preview") {
      const now = new Date().toISOString();
      return NextResponse.json({ post: { ...clean(input.post), updated: now, published: now } });
    }
    if (!input || typeof input !== "object") throw new Problem("Solicitud no válida.");
    return NextResponse.json({ entry: await edit(input) });
  } catch (error) { return failure(error); }
}
