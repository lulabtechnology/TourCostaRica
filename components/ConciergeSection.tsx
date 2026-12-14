import { Copy } from "@/components/Copy";
import Image from "next/image";
import { CONTACT_LINK, Dictionary, Locale } from "@/lib/content";

type ConciergeSectionProps = {
  locale: Locale;
  content: Dictionary["concierge"];
};

export function ConciergeSection({ locale, content }: ConciergeSectionProps) {
  return (
    <section className="concierge-section" id="concierge">
      <div className="page-shell concierge-intro">
        <div>
          <p className="eyebrow">{content.title}</p>
          <h2>{content.subtitle}</h2>
        </div>
        <div className="concierge-intro-copy">
          <Copy>{content.intro}</Copy>
          <p className="concierge-statement">{content.statement}</p>
        </div>
      </div>

      <div className="page-shell concierge-services">
        <div className="section-heading align-left">
          <p className="eyebrow">{content.title}</p>
          <h2>{content.signatureTitle}</h2>
        </div>

        {content.services.map((service, index) => (
          <article id={`concierge-service-${index + 1}`} className={`concierge-service ${index % 2 ? "is-reversed" : ""}`} key={service.title}>
            <div className="concierge-service-media">
              <Image
                src={service.image}
                alt=""
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                className="concierge-service-image"
              />
            </div>
            <div className="concierge-service-copy">
              <h3>
                <span className="service-number">{service.title.split(" ")[0]}</span>{" "}
                {service.title.slice(service.title.indexOf(" ") + 1)}
              </h3>
              <Copy>{service.description}</Copy>
              <ul className="concierge-list">
                {service.items.map((item) => (
                  <li key={item.name}>
                    <strong>{item.name}:</strong>{" "}
                    <Copy>{item.description}</Copy>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <div className="concierge-advantage">
          <div>
            <p className="eyebrow light">{content.title}</p>
            <h2>{content.advantageTitle}</h2>
          </div>
          <div>
            <Copy>{content.advantageBody}</Copy>
            <a className="btn btn-primary" href={CONTACT_LINK}>
              {content.cta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
