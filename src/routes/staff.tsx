import { createFileRoute, redirect } from "@tanstack/react-router";
import { getStaffAccess } from "@/features/staff/staff-api";
import { StaffPage } from "@/features/staff/StaffPage";

export const Route = createFileRoute("/staff")({
  ssr: false,
  beforeLoad: async () => {
    const access = await getStaffAccess();
    if (access === "kitchen") throw redirect({ to: "/kitchen" });
    if (!access) throw redirect({ to: "/login", search: { redirect: "/staff" } });
    return { access };
  },
  head: () => ({
    meta: [
      { title: "Zaaloverzicht – Table ReFit" },
      { name: "description", content: "Live overzicht van alle tafels voor de bediening." },
      { property: "og:title", content: "Zaaloverzicht – Table ReFit" },
      { property: "og:description", content: "Live overzicht van alle tafels voor de bediening." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StaffRoute,
});

function StaffRoute() {
  const { access } = Route.useRouteContext();
  return <StaffPage access={access} />;
}
