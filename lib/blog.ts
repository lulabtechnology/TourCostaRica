import type { Locale } from "@/lib/content";

export type PostInput = {
  title: string;
  slug: string;
  locale: Locale;
  // The original's permanent slug in the opposite language, stored on the translation.
  translationOf?: string;
  excerpt: string;
  author: string;
  cover: string;
  coverAlt: string;
  html: string;
};
export type Summary = Omit<PostInput, "html"> & {
  version: string;
  images: string[];
  updated: string;
  published?: string;
  minutes: number;
};
export type Entry = { id: string; draft: Summary; live?: Summary; archived?: boolean };
export type Article = Summary & { html: string };
export type Operation = "draft" | "publish" | "unpublish" | "archive" | "restore";
export const fonts = ["Georgia", "Arial", "Verdana", "Garamond", "Trebuchet MS", "Times New Roman", "Courier New"];
export const sizes = [12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 56, 64, 72];
export const imagePath = /^\/media\/[0-9a-f-]{36}\.webp$/;
export const emptyPost: PostInput = {
  title: "", slug: "", locale: "es", excerpt: "", author: "", html: "<p></p>", cover: "", coverAlt: ""
};
export function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, 86).replace(/^-+|-+$/g, "");
}
export function articlePath(post: Pick<PostInput, "locale" | "slug">) {
  return `/${post.locale}/blog/${post.slug}`;
}
export function storiesIn(posts: Summary[], locale: Locale) {
  return posts.filter(post => post.locale === locale);
}

// Only the current public versions participate. Unpublishing either side removes both links.
export function translations(posts: Summary[]) {
  const byPath = new Map(posts.map(post => [articlePath(post), post]));
  const pairs = new Map<string, Summary>();
  for (const post of posts) {
    if (!post.translationOf) continue;
    const locale = post.locale === "en" ? "es" : "en";
    const source = byPath.get(articlePath({ locale, slug: post.translationOf }));
    if (!source || source.translationOf) continue;
    pairs.set(articlePath(source), post);
    pairs.set(articlePath(post), source);
  }
  return pairs;
}
export function shortDate(date: string, locale: Locale) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-CR" : "en-US", {
    dateStyle: "long", timeZone: "America/Costa_Rica"
  }).format(new Date(date));
}
export function wordCount(text: string) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}
export const blogCopy = {
  en: {
    title: "Costa Rica travel journal", stories: "Latest stories", guides: "Destination guides",
    intro: "Travel stories and local guides to help you choose where to go, what to see and how to plan your stay in Costa Rica.",
    next: "More from the journal", read: "min read", back: "All stories", skip: "Explore"
  },
  es: {
    title: "Diario de viaje por Costa Rica", stories: "Últimos artículos", guides: "Guías de destinos",
    intro: "Historias de viaje y guías locales para elegir dónde ir, qué visitar y cómo organizar tu estancia en Costa Rica.",
    next: "Sigue leyendo", read: "min de lectura", back: "Todos los artículos", skip: "Explorar"
  }
};
