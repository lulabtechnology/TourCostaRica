import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Copy } from "@/components/Copy";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Planning } from "@/components/Planning";
import { StructuredData } from "@/components/StructuredData";
import { pageMetadata, pageStructuredData } from "@/lib/seo";
import { CONTACT_LINK, getDestination, getDictionary, Locale, locales, whatsappLink } from "@/lib/content";

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getDictionary(locale).destinations.map((destination) => ({
      locale,
      slug: destination.slug
    }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  const destination = getDestination(locale, slug);
  if (!destination) notFound();
  return pageMetadata(destination, locale as Locale);
}

export default async function DestinationDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  if (!locales.includes(rawLocale as Locale)) notFound();
  const locale = (locales.includes(rawLocale as Locale) ? rawLocale : "en") as Locale;
  const dictionary = getDictionary(locale);
  const destination = getDestination(locale, slug);

  if (!destination) notFound();

  return (
    <main>
      <StructuredData data={pageStructuredData(destination, locale)} />
      <Header locale={locale} labels={dictionary.nav} currentSlug={slug} />

      <section className="destination-hero">
        <Image
          src={destination.image.replace(/\.webp$/, "-wide.webp")}
          alt={`${destination.title} Costa Rica`}
          fill
          priority
          sizes="100vw"
          className="destination-hero-image"
        />
        <div className="destination-hero-shade" />
        <div className="page-shell destination-hero-content">
          <Link href={`/${locale}#destinations`} className="back-link">← {dictionary.destinationPage.back}</Link>
          <p className="eyebrow light">{destination.region}</p>
          <h1>{destination.title}</h1>
          <Copy>{destination.summary}</Copy>
          <div className="cta-actions">
            <a className="btn btn-primary" href={whatsappLink(locale, destination.title)} target="_blank" rel="noreferrer">
              {dictionary.destinationPage.whatsapp}
            </a>
            <a className="btn btn-ghost" href={CONTACT_LINK}>
              {dictionary.destinationPage.contact}
            </a>
          </div>
        </div>
      </section>

      <section className="destination-content page-shell">
        <div className="destination-detail-grid">
          <article className="destination-overview">
            <h2>{dictionary.destinationPage.overview}</h2>
            <Copy>{destination.summary}</Copy>
          </article>

          {destination.sections.map((section, index) => (
            <article key={section.title} id={`guide-${index + 1}`}>
              <h2>{section.title}</h2>
              <ul className="destination-info-list">
                {section.items.map((item) => (
                  <li key={`${section.title}-${item.name}`}>
                    <strong>{item.name}:</strong>{" "}
                    <Copy>{item.description}</Copy>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <Planning
        locale={locale}
        eyebrow={dictionary.destinationPage.planning}
        blocks={destination.planningBlocks}
        subject={destination.title}
        cta={dictionary.destinationPage.whatsapp}
        contact={dictionary.destinationPage.contact}
      />

      <Footer locale={locale} tagline={dictionary.footer.tagline} rights={dictionary.footer.rights} />
    </main>
  );
}
