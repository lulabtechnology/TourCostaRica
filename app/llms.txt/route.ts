import { BRAND_NAME, absoluteUrl } from "@/lib/brand";
import { CONTACT_EMAIL, PHONE_CONTACTS, getDictionary } from "@/lib/content";

import { published } from "@/lib/blog-content";
import { articlePath } from "@/lib/blog";

export const dynamic = "force-dynamic";

export async function GET() {
  const posts = await published();
  const dictionary = getDictionary("en");
  const lines = [
    `# ${BRAND_NAME}`,
    "",
    `> ${dictionary.seo.description}`,
    "",
    `- Website: ${absoluteUrl("/en")}`,
    `- Email: ${CONTACT_EMAIL}`,
    ...PHONE_CONTACTS.map((phone) => `- ${phone.country}: ${phone.label}`),
    "- Languages: English (/en) and Spanish (/es). The destination guides are available in both languages.",
    "",
    "## Destinations",
    "",
    ...dictionary.destinations.map((destination) => `- [${destination.title}](${absoluteUrl(`/en/destinations/${destination.slug}`)}): ${destination.summary}`),
    "",
    "## Concierge services",
    "",
    ...dictionary.concierge.services.map((service, i) => `- [${service.title}](${absoluteUrl("/en#concierge-service-" + (i+1))}): ${service.description}`),
    "",
    "## Español",
    "",
    `- [Inicio](${absoluteUrl("/es")})`,
    ...getDictionary("es").destinations.map((destination) => `- [${destination.title}](${absoluteUrl(`/es/destinations/${destination.slug}`)}): ${destination.summary}`),
    "",
    ...getDictionary("es").concierge.services.map((service, i) => `- [${service.title}](${absoluteUrl("/es#concierge-service-" + (i+1))}): ${service.description}`),
    "",
    "## Blog",
    `- [Travel journal](${absoluteUrl("/en/blog")})`,
    `- [Diario de viaje](${absoluteUrl("/es/blog")})`,
    ...posts.map(post => `- [${post.title.replace(/[\r\n\[\]]/g, " ")}](${absoluteUrl(articlePath(post))}) (${post.locale})`),
    "",
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
