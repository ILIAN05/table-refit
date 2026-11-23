import { createFileRoute } from "@tanstack/react-router";
import { SetPasswordPage } from "@/features/staff/SetPasswordPage";

export const Route = createFileRoute("/wachtwoord-instellen")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Wachtwoord kiezen – Table ReFit" },
      { name: "description", content: "Kies een wachtwoord voor je Table ReFit-account." },
      { property: "og:title", content: "Wachtwoord kiezen – Table ReFit" },
      { property: "og:description", content: "Kies een wachtwoord voor je Table ReFit-account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SetPasswordPage,
});
