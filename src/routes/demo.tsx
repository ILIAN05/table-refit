import { createFileRoute, notFound } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";
import { DemoPage } from "@/features/kitchen/DemoPage";

export const Route = createFileRoute("/demo")({
  ssr: false,
  beforeLoad: () => {
    if (!isDemoEnabled()) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Demo – Table ReFit gast en keuken live" },
      { name: "description", content: "Bekijk hoe een bestelling van de gsm van de gast live op het keukenscherm verschijnt." },
      { property: "og:title", content: "Demo – Table ReFit gast en keuken live" },
      { property: "og:description", content: "Een bestelling van de gsm van de gast verschijnt live op het keukenscherm." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DemoPage,
});
