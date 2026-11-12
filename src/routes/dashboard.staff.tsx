import { createFileRoute } from "@tanstack/react-router";
import { TeamPage } from "@/features/team/components/TeamPage";

export const Route = createFileRoute("/dashboard/staff")({
  head: () => ({
    meta: [
      { title: "Personeel – Table ReFit" },
      { name: "description", content: "Personeel uitnodigen en rollen beheren." },
      { property: "og:title", content: "Personeel – Table ReFit" },
      { property: "og:description", content: "Personeel uitnodigen en rollen beheren." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TeamPage,
});
