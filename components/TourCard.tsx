import Image from "next/image";
import { Copy } from "@/components/Copy";
import Link from "next/link";
import { CONTACT_LINK, Destination, Locale, whatsappLink } from "@/lib/content";

type TourCardProps = {
  locale: Locale;
  destination: Destination;
  cta: string;
  contact: string;
  details: string;
};

export function TourCard({ locale, destination, cta, contact, details }: TourCardProps) {
  return (
    <article className="tour-card">
      <Image
        src={destination.image}
        alt={`${destination.title} Costa Rica`}
        fill
        sizes="(max-width: 720px) 100vw, (max-width: 1220px) 48vw, 580px"
        className="tour-card-image"
      />
      <div className="tour-card-shade" />
      <div className="tour-card-content">
        <p className="tour-eyebrow">{destination.region}</p>
        <h3><Link href={`/${locale}/destinations/${destination.slug}`}>{destination.title}</Link></h3>
        <Copy>{destination.summary}</Copy>
        <div className="tour-tags" aria-label={locale === "es" ? "Lo más destacado del destino" : "Destination highlights"}>
          {destination.bestFor.slice(0, 3).map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
        <div className="tour-card-actions">
          <Link className="card-link" aria-label={`${details} · ${destination.title}`} href={`/${locale}/destinations/${destination.slug}`}>
            {details}
          </Link>
          <a className="card-whatsapp" href={whatsappLink(locale, destination.title)} target="_blank" rel="noreferrer">
            {cta}
          </a>
          <a className="card-link" href={CONTACT_LINK}>
            {contact}
          </a>
        </div>
      </div>
    </article>
  );
}
