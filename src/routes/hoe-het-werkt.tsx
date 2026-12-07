import { createFileRoute } from "@tanstack/react-router";
import { HowItWorksPage } from "@/features/home/pages/HowItWorksPage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/hoe-het-werkt")({
  head: () =>
    pageHead({
      title: "Hoe het werkt",
      description:
        "De tafelhouder met QR-code, de gastpagina, het keukenscherm, het zaaloverzicht en het dashboard van Table ReFit. Bestellingen gaan per tafel naar je eigen kassa.",
      path: "/hoe-het-werkt",
    }),
  component: HowItWorksPage,
});
