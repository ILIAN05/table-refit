import { createFileRoute } from "@tanstack/react-router";
import { PosSettingsPage } from "@/features/pos";

export const Route = createFileRoute("/dashboard/pos")({
  head: () => ({
    meta: [
      { title: "Kassa – Table ReFit" },
      { name: "description", content: "Kassakoppeling instellen en het logboek bekijken." },
      { property: "og:title", content: "Kassa – Table ReFit" },
      { property: "og:description", content: "Kassakoppeling instellen en het logboek bekijken." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PosSettingsPage,
});
