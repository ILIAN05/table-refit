import { createFileRoute, redirect } from "@tanstack/react-router";
import { getKitchenAccess } from "@/features/kitchen/api";
import { KitchenPage } from "@/features/kitchen/KitchenPage";

export const Route = createFileRoute("/kitchen")({
  ssr: false,
  beforeLoad: async () => {
    const access = await getKitchenAccess();
    if (!access) throw redirect({ to: "/login", search: { redirect: "/kitchen" } });
    return { access };
  },
  head: () => ({
    meta: [
      { title: "Keukenscherm – Table ReFit" },
      { name: "description", content: "Live bestellingen voor de keuken en de bar." },
      { property: "og:title", content: "Keukenscherm – Table ReFit" },
      { property: "og:description", content: "Live bestellingen voor de keuken en de bar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: KitchenRoute,
});

function KitchenRoute() {
  const { access } = Route.useRouteContext();
  return <KitchenPage access={access} />;
}
