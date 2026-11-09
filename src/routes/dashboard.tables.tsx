import { createFileRoute } from "@tanstack/react-router";
import { TablesList } from "@/features/dashboard/components/TablesList";

export const Route = createFileRoute("/dashboard/tables")({
  head: () => ({
    meta: [
      { title: "Tafels – Table ReFit" },
      { name: "description", content: "Tafels toevoegen, bewerken en deactiveren." },
      { property: "og:title", content: "Tafels – Table ReFit" },
      { property: "og:description", content: "Tafels toevoegen, bewerken en deactiveren." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TablesList,
});
