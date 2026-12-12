import { cache } from "react";
import { notFound } from "next/navigation";
import { JournalArticle } from "@/components/Journal";
import { StructuredData } from "@/components/StructuredData";
import { published, article } from "@/lib/blog-content";
import { blogGraph, blogMetadata } from "@/lib/blog-seo";
import "@/app/journal.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string; slug: string }> };
const getPost = cache(async (locale: string, slug: string) => {
  const summary = (await published()).find(p => p.locale === locale && p.slug === slug);
  if (!summary) notFound();
  return article(summary);
});
export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  return blogMetadata(post.locale, post);
}
export default async function Story({ params }: Props) {
  const { locale, slug } = await params;
  const post = await getPost(locale, slug);
  const related = (await published()).filter(p => p.locale === locale && p.slug !== slug).slice(0, 3);
  return <>
    <StructuredData data={blogGraph(post.locale, [], post)} />
    <JournalArticle post={post} related={related} />
  </>;
}
