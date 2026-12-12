import { notFound } from "next/navigation";
import { JournalIndex } from "@/components/Journal";
import { StructuredData } from "@/components/StructuredData";
import { published } from "@/lib/blog-content";
import { blogGraph, blogMetadata } from "@/lib/blog-seo";
import "@/app/journal.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "es") notFound();
  return blogMetadata(locale);
}
export default async function Blog({ params }: Props) {
  const { locale } = await params;
  if (locale !== "en" && locale !== "es") notFound();
  const posts = await published();
  return <>
    <StructuredData data={blogGraph(locale, posts)} />
    <JournalIndex locale={locale} posts={posts} />
  </>;
}
