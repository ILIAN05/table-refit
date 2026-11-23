import { createFileRoute, redirect } from "@tanstack/react-router";
import { cachedAccess } from "@/lib/auth";
import { isPlatformAdmin } from "@/features/admin/api";
import { AdminPage } from "@/features/admin/components/AdminPage";

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    if (!(await cachedAccess(context.queryClient, "admin", isPlatformAdmin)))
      throw redirect({ to: "/login", search: { redirect: "/admin" } });
  },
  head: () => ({
    meta: [
      { title: "Platformbeheer – Table ReFit" },
      { name: "description", content: "Restaurants beheren voor het Table ReFit-team." },
      { property: "og:title", content: "Platformbeheer – Table ReFit" },
      { property: "og:description", content: "Restaurants beheren voor het Table ReFit-team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});
