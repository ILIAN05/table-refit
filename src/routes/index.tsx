import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Table ReFit – bestellen aan tafel via QR" },
      { name: "description", content: "Table ReFit: gasten bestellen aan tafel via de QR-code op de tafelhouder, de keuken ziet het live. Afrekenen via uw eigen kassa." },
      { property: "og:title", content: "Table ReFit – bestellen aan tafel via QR" },
      { property: "og:description", content: "Gasten bestellen aan tafel via een QR-code, de keuken ziet het live." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return <HomePage />;
}
