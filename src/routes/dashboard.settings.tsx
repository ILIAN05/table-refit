import { createFileRoute } from "@tanstack/react-router";
import { SettingsForm } from "@/features/dashboard/components/SettingsForm";
import { useDashboard } from "@/features/dashboard/hooks";

export const Route = createFileRoute("/dashboard/settings")({
  head: () => ({
    meta: [
      { title: "Instellingen – Table ReFit" },
      { name: "description", content: "Naam, logo, huiskleur, openingsuren en bestelinstellingen van je restaurant." },
      { property: "og:title", content: "Instellingen – Table ReFit" },
      { property: "og:description", content: "Naam, logo, huiskleur, openingsuren en bestelinstellingen van je restaurant." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SettingsRoute,
});

function SettingsRoute() {
  const { current } = useDashboard();
  return (
    <div className="space-y-6">
      <h1 className="text-4xl font-bold tracking-[-0.035em]">Instellingen</h1>
      <SettingsForm restaurantId={current.id} />
    </div>
  );
}
