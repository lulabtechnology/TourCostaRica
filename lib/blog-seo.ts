import type { Metadata } from "next";
import { BRAND_NAME, SHARE_IMAGE, SITE_URL, absoluteUrl } from "@/lib/brand";
import { type Locale } from "@/lib/content";
import { articlePath, blogCopy, type Article, type Summary } from "@/lib/blog";
import { articleLanguages, languages } from "@/lib/site-map";
import { organizationId } from "@/lib/seo";

export function blogMetadata(locale: Locale, post?: Article, translation?: Summary): Metadata {
  const copy = blogCopy[locale];
  const title = `${post?.title || copy.title} | ${BRAND_NAME}`;
  const path = post ? articlePath(post) : `/${locale}/blog`;
  const url = absoluteUrl(path);
  const description = post ? descriptionFor(post) : copy.intro;
  const image = absoluteUrl(post?.cover || post?.images[0] || SHARE_IMAGE);
  return {
    title: { absolute: title }, description,
    alternates: {
      canonical: url,
      ...(!post && { languages: languages("/blog") }),
      ...(post && translation && { languages: articleLanguages(post, translation) }),
      types: { "application/rss+xml": absoluteUrl(`/${locale}/blog/feed.xml`) }
    },
    openGraph: {
      ...(post ? { type: "article" as const, publishedTime: post.published, modifiedTime: post.updated, authors: [post.author || BRAND_NAME] } : { type: "website" as const }),
      siteName: BRAND_NAME, locale: locale === "es" ? "es_CR" : "en_US", title, description, url,
      images: [{ url: image, alt: post?.coverAlt || post?.title || copy.title }]
    },
    twitter: { card: "summary_large_image", title, description, images: [image] }
  };
}

export function descriptionFor(post: Article) {
  if (post.excerpt) return post.excerpt;
  const text = post.html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return text.length <= 158 ? text : text.slice(0, 155).replace(/\s+\S*$/, "") + "…";
}
export function blogGraph(locale: Locale, posts: Summary[], post?: Article) {
  const home = absoluteUrl(`/${locale}`);
  const index = home + "/blog";
  const url = post ? absoluteUrl(articlePath(post)) : index;
  const copy = blogCopy[locale];
  const organization = { "@id": organizationId };
  const breadcrumb = [[BRAND_NAME, home], ["Blog", index], ...(post ? [[post.title, url]] : [])];
  return {
    "@context": "https://schema.org", "@graph": [
      { "@type": "Organization", ...organization, name: BRAND_NAME, url: absoluteUrl("/en"),
        logo: { "@type": "ImageObject", url: absoluteUrl("/brand/icon-512.png") } },
      { "@type": "WebSite", "@id": SITE_URL + "/#website", name: BRAND_NAME, url: absoluteUrl("/en"), publisher: organization, inLanguage: ["es", "en"] },
      { "@type": "BreadcrumbList", "@id": url + "#breadcrumbs",
        itemListElement: breadcrumb.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
      { "@type": "Blog", "@id": index + "#blog", url: index, name: copy.title, description: copy.intro,
        isPartOf: { "@id": SITE_URL + "/#website" }, publisher: organization, inLanguage: locale,
        ...(!post && { blogPost: posts.filter(p => p.locale === locale).map(p => ({
          "@type": "BlogPosting", "@id": absoluteUrl(articlePath(p)) + "#article",
          url: absoluteUrl(articlePath(p)), headline: p.title, datePublished: p.published, dateModified: p.updated
        })) })
      },
      ...(post ? [{
        "@type": "BlogPosting", "@id": url + "#article", url, headline: post.title, description: descriptionFor(post),
        image: post.images.length ? post.images.map(absoluteUrl) : [absoluteUrl("/images/parallax-desktop.webp")],
        inLanguage: locale, mainEntityOfPage: url, isPartOf: { "@id": index + "#blog" },
        author: post.author && post.author !== BRAND_NAME ? { "@type": "Person", name: post.author } : organization,
        publisher: organization, datePublished: post.published, dateModified: post.updated
      }] : [])
    ]
  };
}
