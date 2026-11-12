import { createFileRoute } from "@tanstack/react-router";
import { InventoryPage } from "@/features/inventory";

export const Route = createFileRoute("/dashboard/inventory")({
  head: () => ({
    meta: [
      { title: "Voorraad – Table ReFit" },
      { name: "description", content: "Voorraad, recepten, leveringen en correcties beheren." },
      { property: "og:title", content: "Voorraad – Table ReFit" },
      { property: "og:description", content: "Voorraad, recepten, leveringen en correcties beheren." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: InventoryPage,
});
