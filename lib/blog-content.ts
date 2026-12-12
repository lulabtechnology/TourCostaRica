import "server-only";
import { cache } from "react";
import { connected, readJson } from "@/lib/blog-storage";
import type { Article, Entry, Summary } from "@/lib/blog";

export const catalog = "journal/catalog-v1.json";
export const snapshot = (version: string) => `journal/versions/${version}.json`;
export async function getCatalog() {
  const file = connected ? await readJson<Entry[]>(catalog) : null;
  return { entries: file?.value ?? [], etag: file?.etag };
}
export const published = cache(async () => {
  const { entries } = await getCatalog();
  return entries.flatMap(e => e.live && !e.archived ? [e.live] : [])
    .sort((a, b) => b.published!.localeCompare(a.published!));
});
export async function article(summary: Summary): Promise<Article> {
  const data = await readJson<{ html: string }>(snapshot(summary.version));
  if (!data) throw new Error("Article unavailable");
  return { ...summary, html: data.value.html };
}
