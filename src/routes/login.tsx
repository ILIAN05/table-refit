import { createFileRoute } from "@tanstack/react-router";
import { StaffLoginPage } from "@/features/staff/StaffLoginPage";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Personeel aanmelden – Table ReFit" },
      { name: "description", content: "Aanmelden voor restaurantpersoneel van Table ReFit." },
      { property: "og:title", content: "Personeel aanmelden – Table ReFit" },
      { property: "og:description", content: "Aanmelden voor restaurantpersoneel van Table ReFit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffLoginPage,
});
