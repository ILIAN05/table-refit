import { createFileRoute } from "@tanstack/react-router";
import { SettingsForm } from "@/features/dashboard/components/SettingsForm";
import { SetupChecklist } from "@/features/dashboard/components/SetupChecklist";
import { useDashboard } from "@/features/dashboard/hooks";

export const Route = createFileRoute("/dashboard/")({
  head: () => ({
    meta: [
      { title: "Instellingen – Table ReFit" },
      { name: "description", content: "Naam, logo, openingsuren en bestelinstellingen van je restaurant." },
      { property: "og:title", content: "Instellingen – Table ReFit" },
      { property: "og:description", content: "Naam, logo, openingsuren en bestelinstellingen van je restaurant." },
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
      <SetupChecklist restaurantId={current.id} />
      <SettingsForm restaurantId={current.id} />
    </div>
  );
}
