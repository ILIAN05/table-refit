import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/features/home/pages/AboutPage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/over-ons")({
  head: () =>
    pageHead({
      title: "Over ons",
      description:
        "Table ReFit is een project van vier studenten binnen het vak KMO-Management: Ilian Buscemi, Tuncay Özer, Cansu Altay en Mueez Saidi. 30% van de winst gaat naar een goed doel.",
      path: "/over-ons",
    }),
  component: AboutPage,
});
