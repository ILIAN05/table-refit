import { createFileRoute } from "@tanstack/react-router";
import { DemoRequestPage } from "@/features/home/pages/DemoRequestPage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/demo-aanvragen")({
  head: () =>
    pageHead({
      title: "Demo aanvragen",
      description:
        "Vraag een demo van Table ReFit aan in je eigen zaak in Gent of het Waasland. We tonen het prototype en kijken na of je kassasysteem kan aansluiten.",
      path: "/demo-aanvragen",
    }),
  component: DemoRequestPage,
});
