import { CONTACT_EMAIL, REGION, SITE_NAME, SITE_URL } from "./site-config";

type PageHeadInput = {
  title: string;
  description: string;
  path: string;
  /** Extra JSON-LD objects for this page (schema.org). */
  jsonLd?: Record<string, unknown>[];
};

const ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  email: CONTACT_EMAIL,
  slogan: "Slim schikken, vlot bestellen, sterk scoren.",
  description:
    "Tafelhouder met een eigen QR-code per tafel, gekoppeld aan een digitaal bestelsysteem voor onafhankelijke horecazaken.",
  areaServed: REGION,
};

/** head() for a public page: title, description, canonical URL, Open Graph and JSON-LD. */
export function pageHead({ title, description, path, jsonLd = [] }: PageHeadInput) {
  const url = `${SITE_URL}${path === "/" ? "" : path}`;
  const fullTitle = path === "/" ? title : `${title} – ${SITE_NAME}`;
  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:locale", content: "nl_BE" },
      { property: "og:site_name", content: SITE_NAME },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [...(path === "/" ? [ORGANIZATION] : []), ...jsonLd].map((data) => ({
      type: "application/ld+json",
      children: JSON.stringify(data),
    })),
  };
}
