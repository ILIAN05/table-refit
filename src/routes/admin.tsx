import { createFileRoute, redirect } from "@tanstack/react-router";
import { isPlatformAdmin } from "@/features/admin/api";
import { AdminPage } from "@/features/admin/components/AdminPage";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    if (!(await isPlatformAdmin()))
      throw redirect({ to: "/login", search: { redirect: "/admin" } });
  },
  head: () => ({
    meta: [
      { title: "Platformbeheer – Table ReFit" },
      { name: "description", content: "Restaurants beheren voor het Table ReFit-team." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});
