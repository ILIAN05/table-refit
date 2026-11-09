import { createFileRoute } from "@tanstack/react-router";
import { MenuPage } from "@/features/dashboard/components/menu/MenuPage";

export const Route = createFileRoute("/dashboard/menu")({
  head: () => ({
    meta: [
      { title: "Menu – Table ReFit" },
      { name: "description", content: "Categorieën, gerechten, opties en allergenen beheren." },
      { property: "og:title", content: "Menu – Table ReFit" },
      { property: "og:description", content: "Categorieën, gerechten, opties en allergenen beheren." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: MenuPage,
});
