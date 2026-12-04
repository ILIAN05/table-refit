import { createFileRoute, redirect } from "@tanstack/react-router";
import { cachedAccess } from "@/lib/auth";
import { getKitchenAccess } from "@/features/kitchen/api";
import { KitchenPage } from "@/features/kitchen/KitchenPage";

export const Route = createFileRoute("/kitchen")({
  ssr: false,
  validateSearch: (search: Record<string, unknown>): { restaurant?: string } => {
    const r = search["restaurant"];
    return typeof r === "string" && r.length > 0 ? { restaurant: r } : {};
  },
  beforeLoad: async ({ context, search }) => {
    const cacheKey = search.restaurant ? `kitchen:${search.restaurant}` : "kitchen";
    const access = await cachedAccess(context.queryClient, cacheKey, () =>
      getKitchenAccess(search.restaurant),
    );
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
