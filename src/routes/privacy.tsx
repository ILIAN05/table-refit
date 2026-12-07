import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/features/legal/components/PrivacyPage";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacyverklaring – Table ReFit" },
      {
        name: "description",
        content:
          "Privacyverklaring (GDPR) van Table ReFit: welke gegevens wij verwerken, waarom, hoelang en wat uw rechten zijn.",
      },
      { property: "og:title", content: "Privacyverklaring – Table ReFit" },
      {
        property: "og:description",
        content:
          "Privacyverklaring (GDPR) van Table ReFit: welke gegevens wij verwerken en wat uw rechten zijn.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: PrivacyPage,
});
