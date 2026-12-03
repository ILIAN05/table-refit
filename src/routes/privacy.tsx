import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/features/home/pages/PrivacyPage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageHead({
      title: "Privacyverklaring",
      description:
        "Welke gegevens Table ReFit via de website, het contactformulier en de bestelapp verwerkt, en wat je rechten zijn.",
      path: "/privacy",
    }),
  component: PrivacyPage,
});
