import { createFileRoute } from "@tanstack/react-router";
import { isSubject, type Subject } from "@/features/home/contact/schema";
import { ContactPage } from "@/features/home/pages/ContactPage";
import { pageHead } from "@/features/home/seo";

type ContactSearch = { onderwerp?: Subject };

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>): ContactSearch =>
    isSubject(search["onderwerp"]) ? { onderwerp: search["onderwerp"] } : {},
  head: () =>
    pageHead({
      title: "Contact",
      description:
        "Neem contact op met Table ReFit via het contactformulier of info@tablerefit.be. Voor horecazaken in Gent en het Waasland.",
      path: "/contact",
    }),
  component: ContactRoute,
});

function ContactRoute() {
  const { onderwerp } = Route.useSearch();
  return <ContactPage subject={onderwerp} />;
}
