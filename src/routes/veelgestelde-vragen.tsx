import { createFileRoute } from "@tanstack/react-router";
import { ALL_FAQS, faqJsonLd } from "@/features/home/content/faq";
import { FaqPage } from "@/features/home/pages/FaqPage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/veelgestelde-vragen")({
  head: () =>
    pageHead({
      title: "Veelgestelde vragen",
      description:
        "Antwoorden over Table ReFit: bestellen zonder app, allergenen, de koppeling met je kassa, betalen bij de ober, je personeel en de pilot.",
      path: "/veelgestelde-vragen",
      jsonLd: [faqJsonLd(ALL_FAQS)],
    }),
  component: FaqPage,
});
