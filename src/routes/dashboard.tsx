import { createFileRoute, redirect } from "@tanstack/react-router";
import { cachedAccess } from "@/lib/auth";
import { getDashboardAccess } from "@/features/dashboard/api";
import { DashboardLayout } from "@/features/dashboard/components/DashboardLayout";

export const Route = createFileRoute("/dashboard")({
  ssr: false,
  beforeLoad: async ({ context }) => {
    const access = await cachedAccess(context.queryClient, "dashboard", getDashboardAccess);
    if (access === "staff") throw redirect({ to: "/staff" });
    if (access === "kitchen") throw redirect({ to: "/kitchen" });
    if (!access) throw redirect({ to: "/login", search: { redirect: "/dashboard" } });
    return { restaurants: access };
  },
  head: () => ({
    meta: [
      { title: "Dashboard – Table ReFit" },
      { name: "description", content: "Beheer je restaurant, tafels en QR-codes." },
      { property: "og:title", content: "Dashboard – Table ReFit" },
      { property: "og:description", content: "Beheer je restaurant, tafels en QR-codes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashboardRoute,
});

function DashboardRoute() {
  const { restaurants } = Route.useRouteContext();
  return <DashboardLayout restaurants={restaurants} />;
}
