import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/features/home/pages/HomePage";
import { pageHead } from "@/features/home/seo";

export const Route = createFileRoute("/")({
  head: () =>
    pageHead({
      title: "Table ReFit – QR-bestellen aan tafel voor horecazaken",
      description:
        "Tafelhouder met een eigen QR-code per tafel. Gasten bestellen zelf, de bestelling komt per tafel in keuken en kassa. Afrekenen blijft bij je team.",
      path: "/",
    }),
  component: HomePage,
});
