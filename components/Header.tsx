import { Mail } from "lucide-react";
import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { BRAND_NAME } from "@/lib/brand";
import { CONTACT_LINK, Locale, whatsappLink } from "@/lib/content";

type HeaderProps = {
  locale: Locale;
  labels: {
    home: string;
    tours: string;
    concierge: string;
    contact: string;
    whatsapp: string;
  };
  currentSlug?: string;
  blog?: boolean;
  translatedSlug?: string;
};

export function Header({ locale, labels, currentSlug, blog, translatedSlug }: HeaderProps) {
  const otherLocale = locale === "en" ? "es" : "en";
  const languageHref = blog
    ? `/${otherLocale}/blog` + (translatedSlug ? "/" + translatedSlug : "")
    : currentSlug ? `/${otherLocale}/destinations/${currentSlug}` : `/${otherLocale}`;

  return (
    <header className="site-header">
      <Link className="brand" href={`/${locale}`} aria-label={BRAND_NAME}>
        <BrandLogo />
      </Link>

      <nav className="nav-links" aria-label={locale === "es" ? "Navegación principal" : "Main navigation"}>
        <Link href={`/${locale}`}>{labels.home}</Link>
        <Link href={`/${locale}#destinations`}>{labels.tours}</Link>
        <Link href={`/${locale}#concierge`}>{labels.concierge}</Link>
        <Link href={`/${locale}/blog`} aria-current={blog ? "page" : undefined}>Blog</Link>
        <a href={CONTACT_LINK}>{labels.contact}</a>
      </nav>

      <div className="header-actions">
        <Link className="mobile-blog" href={`/${locale}/blog`}>Blog</Link>
        <a className="mobile-email" href={CONTACT_LINK} aria-label={locale === "es" ? "Enviar correo" : "Send an email"}>
          <Mail size={20} strokeWidth={1.7} aria-hidden="true" />
        </a>
        <Link className="language-switch" href={languageHref} hrefLang={otherLocale} lang={otherLocale} aria-label={otherLocale === "es" ? "Versión en español" : "English version"}>
          {otherLocale.toUpperCase()}
        </Link>
        <a className="header-whatsapp" href={whatsappLink(locale)} target="_blank" rel="noreferrer">
          {labels.whatsapp}
        </a>
      </div>
    </header>
  );
}
