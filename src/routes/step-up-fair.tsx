import { createFileRoute } from "@tanstack/react-router";
import { FairPage } from "@/features/home/pages/FairPage";
import { pageHead } from "@/features/home/seo";
import { FAIR, SITE_URL } from "@/features/home/site-config";

const EVENT = {
  "@context": "https://schema.org",
  "@type": "Event",
  name: "Table ReFit op de STEP UP Fair 2026",
  description:
    "Table ReFit toont het prototype live: scan zelf een QR-code en zie hoe een bestelling van tafel naar keuken loopt.",
  startDate: FAIR.startsAt,
  endDate: FAIR.endsAt,
  eventStatus: "https://schema.org/EventScheduled",
  eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
  url: `${SITE_URL}/step-up-fair`,
  location: {
    "@type": "Place",
    name: FAIR.venue,
    address: {
      "@type": "PostalAddress",
      streetAddress: FAIR.street,
      postalCode: FAIR.postcode,
      addressLocality: FAIR.city,
      addressCountry: "BE",
    },
  },
  organizer: { "@type": "Organization", name: FAIR.organiser },
  performer: { "@type": "Organization", name: "Table ReFit", url: SITE_URL },
};

export const Route = createFileRoute("/step-up-fair")({
  head: () =>
    pageHead({
      title: "STEP UP Fair 2026",
      description:
        "Table ReFit staat op maandag 14 december 2026 van 16.00 tot 20.00 uur op de STEP UP Fair van UNIZO in het Wintercircus in Gent. Scan zelf een QR-code aan onze stand.",
      path: "/step-up-fair",
      jsonLd: [EVENT],
    }),
  component: FairPage,
});
