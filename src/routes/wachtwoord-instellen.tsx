import { createFileRoute } from "@tanstack/react-router";
import { SetPasswordPage } from "@/features/staff/SetPasswordPage";

export const Route = createFileRoute("/wachtwoord-instellen")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Wachtwoord kiezen – Table ReFit" },
      { name: "description", content: "Kies een wachtwoord voor je Table ReFit-account." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SetPasswordPage,
});
