import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/StructuredData";
import { pageMetadata, pageStructuredData } from "@/lib/seo";
import { ConciergeSection } from "@/components/ConciergeSection";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ParallaxSection } from "@/components/ParallaxSection";
import { TourCard } from "@/components/TourCard";
import { Copy } from "@/components/Copy";
import { Planning } from "@/components/Planning";
import { getDictionary, Locale, locales } from "@/lib/content";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  return pageMetadata(undefined, locale as Locale);
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  if (!locales.includes(rawLocale as Locale)) notFound();
  const locale = (locales.includes(rawLocale as Locale) ? rawLocale : "en") as Locale;
  const dictionary = getDictionary(locale);

  return (
    <main>
      <StructuredData data={pageStructuredData(undefined, locale)} />
      <Header locale={locale} labels={dictionary.nav} />
      <Hero
        locale={locale}
        eyebrow={dictionary.hero.eyebrow}
        title={dictionary.hero.title}
        subtitle={dictionary.hero.subtitle}
        primary={dictionary.hero.primary}
        secondary={dictionary.hero.secondary}
      />

      <section className="intro-section page-shell">
        <div className="intro-copy">
          <h2>{dictionary.intro.title}</h2>
          <Copy>{dictionary.intro.body}</Copy>
        </div>
      </section>

      <section className="tours-section page-shell" id="destinations">
        <div className="section-heading">
          <p className="eyebrow">{dictionary.tours.eyebrow}</p>
          <h2>{dictionary.tours.title}</h2>
          <Copy>{dictionary.tours.body}</Copy>
        </div>
        <div className="tour-grid">
          {dictionary.destinations.map((destination) => (
            <TourCard
              key={destination.slug}
              locale={locale}
              destination={destination}
              cta={dictionary.tours.cta}
              contact={dictionary.tours.contact}
              details={dictionary.tours.details}
            />
          ))}
        </div>
      </section>

      <ParallaxSection
        locale={locale}
        eyebrow={dictionary.parallax.eyebrow}
        title={dictionary.parallax.title}
        body={dictionary.parallax.body}
        cta={dictionary.parallax.cta}
        contact={dictionary.parallax.contact}
      />

      <ConciergeSection locale={locale} content={dictionary.concierge} />

      <Planning
        locale={locale}
        eyebrow={dictionary.planner.eyebrow}
        blocks={[dictionary.planner]}
        cta={dictionary.planner.cta}
        contact={dictionary.planner.contact}
      />

      <Footer locale={locale} tagline={dictionary.footer.tagline} rights={dictionary.footer.rights} />
    </main>
  );
}
