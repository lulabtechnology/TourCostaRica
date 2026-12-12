import { absoluteUrl, BRAND_NAME } from "@/lib/brand";
import { published } from "@/lib/blog-content";
import { articlePath, blogCopy } from "@/lib/blog";

export const dynamic = "force-dynamic";
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "es") return new Response(null, { status: 404 });
  const posts = (await published()).filter(p => p.locale === locale).slice(0, 30);
  const url = absoluteUrl(`/${locale}/blog`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>${escape(blogCopy[locale].title)} | ${BRAND_NAME}</title><link>${url}</link>
<description>${escape(blogCopy[locale].intro)}</description><language>${locale}</language>
<atom:link href="${url}/feed.xml" rel="self" type="application/rss+xml"/>
${posts.map(p => `<item><title>${escape(p.title)}</title><link>${absoluteUrl(articlePath(p))}</link>
<guid>${absoluteUrl(articlePath(p))}</guid><pubDate>${new Date(p.published!).toUTCString()}</pubDate>
<description>${escape(p.excerpt || p.title)}</description></item>`).join("\n")}
</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
