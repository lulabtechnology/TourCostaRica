import type { NextRequest } from "next/server";
import { failure, requireOrigin, signIn, signOut } from "@/lib/blog-auth";

export async function POST(request: NextRequest) {
  try { requireOrigin(request); return await signIn(request); }
  catch (e) { return failure(e); }
}
export async function DELETE(request: NextRequest) {
  try { requireOrigin(request); return await signOut(request); }
  catch (e) { return failure(e); }
}
