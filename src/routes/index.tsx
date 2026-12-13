import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TableRefit — Meer tijd voor uw gasten, minder voor bestellingen" },
      {
        name: "description",
        content:
          "TableRefit verbindt uw gasten, bediening en keuken via één peper- en zouthouder met geïntegreerde QR-code. Geen app nodig, afrekenen via uw eigen witte kassa.",
      },
      {
        property: "og:title",
        content: "TableRefit — Slimme horeca, menselijke service",
      },
      {
        property: "og:description",
        content:
          "Digitaal menu in NL/FR/EN, allergenenfilter en rechtstreekse bestellingen naar de keuken via één compacte tafelhouder.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "nl_BE" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <HomePage />;
}
