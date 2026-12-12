import { published } from "@/lib/blog-content";
import { sitemapEntries } from "@/lib/site-map";

export const dynamic = "force-dynamic";
export default async function sitemap() {
  return sitemapEntries(await published());
}
