import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/features/dashboard/components/OverviewPage";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Vandaag – Table ReFit" },
      {
        name: "description",
        content: "Overzicht van vandaag: bestellingen, tafels en wat aandacht vraagt.",
      },
      { property: "og:title", content: "Vandaag – Table ReFit" },
      {
        property: "og:description",
        content: "Overzicht van vandaag: bestellingen, tafels en wat aandacht vraagt.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: OverviewPage,
});
