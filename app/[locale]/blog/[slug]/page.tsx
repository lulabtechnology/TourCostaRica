import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { JournalArticle } from "@/components/Journal";
import { StructuredData } from "@/components/StructuredData";
import { published, article } from "@/lib/blog-content";
import { articlePath, storiesIn, translations } from "@/lib/blog";
import { blogGraph, blogMetadata } from "@/lib/blog-seo";
import "@/app/journal.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string; slug: string }> };
const getPost = cache(async (locale: string, slug: string) => {
  if (locale !== "en" && locale !== "es") notFound();
  const posts = await published();
  const local = storiesIn(posts, locale);
  const summary = local.find(p => p.slug === slug);
  const pairs = translations(posts);
  if (!summary) {
    // A copied URL with only its locale changed should use the localized slug.
    const original = posts.find(p => p.slug === slug && p.locale !== locale);
    const target = original && pairs.get(articlePath(original));
    if (target) redirect(articlePath(target));
    notFound();
  }
  return {
    post: await article(summary),
    translation: pairs.get(articlePath(summary)),
    related: local.filter(p => p.slug !== slug).slice(0, 3)
  };
});
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const { post, translation } = await getPost(locale, slug);
  return blogMetadata(post.locale, post, translation);
}
export default async function Story({ params }: Props) {
  const { locale, slug } = await params;
  const { post, related, translation } = await getPost(locale, slug);
  return <>
    <StructuredData data={blogGraph(post.locale, [], post)} />
    <JournalArticle post={post} related={related} translatedSlug={translation?.slug} />
  </>;
}
