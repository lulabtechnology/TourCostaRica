import "server-only";
import { randomUUID } from "node:crypto";
import sanitize from "sanitize-html";
import { fonts, sizes, imagePath, slugify, wordCount, type Entry, type PostInput, type Operation, type Summary } from "@/lib/blog";
import { catalog, snapshot } from "@/lib/blog-content";
import { conflict, Problem, readJsonForUpdate, saveJson } from "@/lib/blog-storage";

const typefaces = new RegExp(`^['"]?(?:${fonts.join("|")})['"]?$`, "i");
const size = new RegExp(`^(?:${sizes.join("|")})px$`);
export function clean(data: PostInput) {
  if (!data || (data.locale !== "es" && data.locale !== "en")) throw new Problem("Idioma no válido.");
  function field(value: string, max: number) {
    if (typeof value !== "string" || value.length > max) throw new Problem("Revisa la longitud de los campos.");
    return value.trim();
  }
  const title = field(data.title, 155);
  const slug = slugify(field(data.slug, 100) || title);
  const translationOf = field(data.translationOf ?? "", 86);
  if (translationOf && slugify(translationOf) !== translationOf) throw new Problem("Traducción no válida.");
  const cover = field(data.cover, 100);
  if (cover && !imagePath.test(cover)) throw new Problem("Portada no válida.");
  const images = new Set<string>(cover ? [cover] : []);
  const html = sanitize(field(data.html, 400000), {
    allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "s", "u", "span", "code", "pre", "blockquote", "a", "img", "ul", "ol", "li", "hr", "br"],
    allowedAttributes: {
      a: ["href", "rel"], img: ["src", "alt", "width", "loading", "decoding"],
      span: ["style"], p: ["style"], h2: ["style"], h3: ["style"], h4: ["style"], ol: ["start"]
    },
    allowedStyles: {
      span: { "font-size": [size], "font-family": [typefaces],
        color: [/^#[\da-f]{6}$/i, /^rgb\(\s*\d{1,3},\s*\d{1,3},\s*\d{1,3}\)$/] },
      "*": { "text-align": [/^(left|right|center|justify)$/] }
    },
    allowedSchemes: ["https", "http", "mailto", "tel"],
    allowProtocolRelative: false,
    transformTags: {
      a: sanitize.simpleTransform("a", { rel: "noopener noreferrer" }),
      img(tagName, attrs) {
        if (!imagePath.test(attrs.src || "")) throw new Problem("Sube las imágenes desde el botón de fotos del editor.");
        images.add(attrs.src);
        const attribs: Record<string, string> = { src: attrs.src, alt: (attrs.alt || "").slice(0, 240), loading: "lazy", decoding: "async" };
        if (/^\d{2,4}$/.test(attrs.width || "")) attribs.width = attrs.width;
        return { tagName, attribs };
      }
    }
  });
  const text = sanitize(html.replace(/<\/(p|li|h[234])>/g, " "), { allowedTags: [], allowedAttributes: {} })
    .replace(/&nbsp;/g, " ").trim();
  if (!title || !slug) throw new Problem("Escribe el título y una dirección válida.");
  if (images.size > 60) throw new Problem("Máximo de 60 imágenes por artículo.");
  return {
    title, locale: data.locale, slug, html, cover, coverAlt: field(data.coverAlt, 240), text,
    ...(translationOf && { translationOf }),
    author: field(data.author, 100), excerpt: field(data.excerpt, 240), images: [...images],
    minutes: Math.max(1, Math.ceil(wordCount(text) / 210))
  };
}

export type Edit = { id?: string; version?: string; operation: Operation; post: PostInput };
export async function edit(input: Edit) {
  const { id, version, operation, post } = input;
  const { value: entries = [], etag } = await readJsonForUpdate<Entry[]>(catalog) ?? {};
  const previous = entries.find(e => e.id === id);
  if (id && !previous) throw new Problem("Artículo no encontrado.", 404);
  if (previous && previous.draft.version !== version) throw conflict();
  let next: Entry;
  if (operation === "draft" || operation === "publish") {
    if (previous?.archived) throw new Problem("Restaura el artículo para editarlo.");
    const { html, text, ...fields } = clean(post);
    if (operation === "publish" && !text) throw new Problem("Añade texto al artículo antes de publicar.");
    if (previous?.draft.published && (fields.slug !== previous.draft.slug || fields.locale !== previous.draft.locale)) {
      throw new Problem("La dirección de un artículo publicado es permanente.");
    }
    if (entries.some(e => e.id !== id && e.draft.slug === fields.slug && e.draft.locale === fields.locale)) {
      throw new Problem("Ya existe esa dirección en este idioma. Elige otra.", 409);
    }
    if (fields.translationOf) {
      const other = entries.filter(row => row.id !== id && !row.archived)
        .flatMap(row => row.live ? [row.live, row.draft] : [row.draft]);
      const source = other.find(p => p.locale !== fields.locale && p.slug === fields.translationOf && p.published);
      const linked = other.some(p => p.locale === fields.locale
        ? p.translationOf === fields.translationOf
        : p.translationOf === fields.slug || (p.slug === fields.translationOf && p.translationOf));
      if (linked) throw new Problem("Uno de los artículos ya tiene una traducción vinculada.", 409);
      if (!source && previous?.draft.translationOf !== fields.translationOf) {
        throw new Problem("Selecciona un artículo publicado en el otro idioma.");
      }
    }
    const now = new Date().toISOString();
    const draft: Summary = { ...fields, version: randomUUID(), updated: now, published: previous?.draft.published };
    if (operation === "publish") draft.published ||= now;
    next = { id: id || randomUUID(), draft, live: operation === "publish" ? draft : previous?.live };
    // Store a new immutable version before atomically moving either pointer.
    await saveJson(snapshot(draft.version), { ...draft, html });
  } else {
    if (!previous || !["archive", "restore", "unpublish"].includes(operation)) throw new Problem("Acción no válida.");
    next = { ...previous, live: undefined, archived: operation === "archive" };
  }
  const updated = [next, ...entries.filter(e => e.id !== next.id)];
  await saveJson(catalog, updated, etag);
  return next;
}
