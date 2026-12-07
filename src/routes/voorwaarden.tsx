import { createFileRoute } from "@tanstack/react-router";
import { TermsPage } from "@/features/legal/components/TermsPage";

export const Route = createFileRoute("/voorwaarden")({
  head: () => ({
    meta: [
      { title: "Algemene voorwaarden – Table ReFit" },
      {
        name: "description",
        content:
          "Algemene voorwaarden van Table ReFit voor de verkoop van tafelhouders en digitale diensten aan professionele klanten.",
      },
      { property: "og:title", content: "Algemene voorwaarden – Table ReFit" },
      {
        property: "og:description",
        content:
          "Algemene voorwaarden van Table ReFit voor professionele klanten en horecazaken.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: TermsPage,
});
