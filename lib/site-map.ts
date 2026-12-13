import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/brand";
import { getDictionary, locales } from "@/lib/content";
import { articlePath, translations, type Summary } from "@/lib/blog";

export function languages(suffix: string) {
  return { en: absoluteUrl("/en" + suffix), es: absoluteUrl("/es" + suffix), "x-default": absoluteUrl("/en" + suffix) };
}
export function articleLanguages(post: Summary, other: Summary) {
  const en = absoluteUrl(articlePath(post.locale === "en" ? post : other));
  const es = absoluteUrl(articlePath(post.locale === "es" ? post : other));
  return { en, es, "x-default": en };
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
  const pairs = translations(posts);
  const articles = posts.map(post => {
    const other = pairs.get(articlePath(post));
    return {
      url: absoluteUrl(articlePath(post)), lastModified: post.updated,
      ...(other && { alternates: { languages: articleLanguages(post, other) } }),
      ...(post.images.length ? { images: post.images.map(absoluteUrl) } : {})
    };
  });
  return [...sites, ...articles];
}
