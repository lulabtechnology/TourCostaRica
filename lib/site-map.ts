import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/brand";
import { getDictionary, locales } from "@/lib/content";
import { articlePath, type Summary } from "@/lib/blog";

export function languages(suffix: string) {
  return { en: absoluteUrl("/en" + suffix), es: absoluteUrl("/es" + suffix), "x-default": absoluteUrl("/en" + suffix) };
}
export function sitemapEntries(posts: Summary[]): MetadataRoute.Sitemap {
  const sites = locales.flatMap(locale => {
    const page = (suffix: string, images: string[]) => ({
      url: absoluteUrl(`/${locale}${suffix}`), alternates: { languages: languages(suffix) }, images: images.map(absoluteUrl)
    });
    const dictionary = getDictionary(locale);
    return [
      page("", ["/images/hero-video-poster-desktop.webp", ...dictionary.concierge.services.map(s => s.image)]),
      ...dictionary.destinations.map(d => page("/destinations/" + d.slug, [d.image.replace(/\.webp$/, "-wide.webp"), d.image])),
      page("/blog", ["/images/parallax-desktop.webp"])
    ];
  });
  const articles = posts.map(post => ({
    url: absoluteUrl(articlePath(post)), lastModified: post.updated,
    ...(post.images.length ? { images: post.images.map(absoluteUrl) } : {})
  }));
  return [...sites, ...articles];
}
