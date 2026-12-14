import { preload } from "react-dom";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { Copy } from "@/components/Copy";
import { HeroVideo } from "@/components/HeroVideo";
import { Locale, whatsappLink } from "@/lib/content";

type HeroProps = {
  locale: Locale;
  eyebrow: string;
  title: string;
  subtitle: string;
  primary: string;
  secondary: string;
};

export function Hero({ locale, eyebrow, title, subtitle, primary, secondary }: HeroProps) {
  // The approved video can be added later without changing any page copy/layout.
  const videoSrc = existsSync(join(process.cwd(), "public/videos/costa-rica-hero.mp4"))
    ? "/videos/costa-rica-hero.mp4"
    : undefined;

  // Mutually exclusive hints keep small screens from fetching both posters.
  preload("/images/hero-video-poster-mobile.webp", { as: "image", media: "(max-width: 760px)", fetchPriority: "high" });
  preload("/images/hero-video-poster-desktop.webp", { as: "image", media: "(min-width: 761px)", fetchPriority: "high" });
  return (
    <section className="hero" aria-label={locale === "es" ? "Portada de Costa Rica" : "Costa Rica hero image"}>
      <picture className="hero-picture">
        <source media="(max-width: 760px)" srcSet="/images/hero-video-poster-mobile.webp" />
        <img
          src="/images/hero-video-poster-desktop.webp"
          alt={locale === "es" ? "Selva tropical, costa y naturaleza de Costa Rica" : "Costa Rica rainforest, coastline and nature"}
          fetchPriority="high"
          style={{ width: "100%", height: "100%" }}
          className="hero-image"
        />
      </picture>
      {videoSrc && <HeroVideo src={videoSrc} locale={locale} />}
      <div className="hero-overlay" />
      <div className="hero-content page-shell">
        <p className="eyebrow light">{eyebrow}</p>
        <h1>{title.replace(/(pura) (vida)/i, "$1\u00a0$2")}</h1>
        <Copy className="hero-subtitle">{subtitle}</Copy>
        <div className="hero-actions">
          <a className="btn btn-primary" href="#destinations">{primary}</a>
          <a className="btn btn-ghost" href={whatsappLink(locale)} target="_blank" rel="noreferrer">
            {secondary}
          </a>
        </div>
      </div>
    </section>
  );
}
