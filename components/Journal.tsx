import Link from "next/link";
import { BRAND_NAME } from "@/lib/brand";
import { getDictionary, type Locale } from "@/lib/content";
import { type Article, type Summary, articlePath, blogCopy, shortDate, storiesIn } from "@/lib/blog";
import { Copy } from "@/components/Copy";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const fallback = "/images/parallax-desktop.webp";
function Stories({ locale, posts, title }: { locale: Locale; posts: Summary[]; title: string }) {
  if (!posts.length) return null;
  return <section className="journal-section page-shell">
    <h2>{title}</h2>
    <div className="story-grid">{posts.map(post =>
      <Link key={post.version} href={articlePath(post)} className="story-card" lang={post.locale}>
        <div className="story-cover"><img loading="lazy" src={post.cover || post.images[0] || fallback} alt={post.coverAlt || ""} /></div>
        <small>{post.locale.toUpperCase()} &nbsp; / &nbsp; {shortDate(post.published!, locale)} &nbsp; · &nbsp; {post.minutes} {blogCopy[locale].read}</small>
        <h3>{post.title} <span aria-hidden="true">↗</span></h3>
        {post.excerpt && <Copy>{post.excerpt}</Copy>}
      </Link>
    )}</div>
  </section>;
}

export function JournalIndex({ locale, posts }: {locale: Locale; posts: Summary[]}) {
  const dictionary = getDictionary(locale);
  const copy = blogCopy[locale];
  return <div className="journal">
    <Header locale={locale} labels={dictionary.nav} blog />
    <main>
      <section className="journal-hero">
        <picture>
          <source media="(max-width: 760px)" srcSet="/images/parallax-mobile.webp" />
          <img src={fallback} alt="" fetchPriority="high" />
        </picture>
        <div className="page-shell">
          <p className="eyebrow light">Blog</p>
          <h1>{copy.title}</h1>
          <Copy className="journal-lead">{copy.intro}</Copy>
        </div>
      </section>
      <Stories posts={storiesIn(posts, locale)} locale={locale} title={copy.stories} />
      <section className="journal-section page-shell">
        <h2>{copy.guides}</h2>
        <div className="guide-grid">{dictionary.destinations.map(d =>
          <Link className="guide" key={d.slug} href={`/${locale}/destinations/${d.slug}`}>
            <img src={d.image} loading="lazy" alt="" />
            <div><small>{d.region}</small><h3>{d.title}</h3></div>
            <span aria-hidden="true">↗</span>
          </Link>
        )}</div>
      </section>
    </main>
    <Footer locale={locale} {...dictionary.footer} />
  </div>;
}

// The editor previews the same component and server-sanitized HTML as the public page.
export function JournalArticle({ post, related = [], translatedSlug }: {post: Article; related?: Summary[]; translatedSlug?: string}) {
  const { locale } = post;
  const dictionary = getDictionary(locale);
  const copy = blogCopy[locale];
  return <div className="journal" lang={locale}>
    <Header locale={locale} labels={dictionary.nav} blog translatedSlug={translatedSlug} />
    <main>
      <article>
        <header className="journal-hero article-hero">
          <img src={post.cover || fallback} alt={post.coverAlt || ""} fetchPriority="high" />
          <div className="page-shell">
            <Link className="back-link" href={`/${locale}/blog`}>← {copy.back}</Link>
            <h1>{post.title}</h1>
            <div className="byline">
              <span>{post.author || BRAND_NAME}</span>
              <time dateTime={post.published}>{shortDate(post.published || post.updated, locale)}</time>
              <span>{post.minutes} {copy.read}</span>
            </div>
          </div>
        </header>
        <div className="reading-width">
          {post.excerpt && <Copy className="article-deck">{post.excerpt}</Copy>}
          <div className="article-body" dangerouslySetInnerHTML={{ __html: post.html }} />
          <Link className="article-return" href={`/${locale}/blog`}>← {copy.back}</Link>
        </div>
      </article>
      <Stories locale={locale} posts={related} title={copy.next} />
    </main>
    <Footer locale={locale} {...dictionary.footer} />
  </div>;
}
