import { createFileRoute } from "@tanstack/react-router";
import { QrPage } from "@/features/dashboard/components/QrPage";

export const Route = createFileRoute("/dashboard/qr")({
  head: () => ({
    meta: [
      { title: "QR-codes – Table ReFit" },
      { name: "description", content: "QR-codes per tafel downloaden als PDF, PNG of SVG." },
      { property: "og:title", content: "QR-codes – Table ReFit" },
      { property: "og:description", content: "QR-codes per tafel downloaden als PDF, PNG of SVG." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QrPage,
});
