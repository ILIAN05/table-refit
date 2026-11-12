import { Link } from "@tanstack/react-router";
import { useMembers } from "@/features/team/hooks";
import { useRestaurant, useTables } from "../hooks";
import { useMenu } from "../menu-hooks";
import { isSetupComplete, setupSteps } from "../setup-checklist";

/** Shown on the settings page until a new restaurant has the basics in place. */
export function SetupChecklist({ restaurantId }: { restaurantId: string }) {
  const restaurant = useRestaurant(restaurantId);
  const tables = useTables(restaurantId);
  const menu = useMenu(restaurantId);
  const members = useMembers(restaurantId);
  const r = restaurant.data;
  if (!r || r.is_demo || !tables.data || !menu.data || !members.data) return null;

  const steps = setupSteps({
    logoUrl: r.logo_url,
    brandColor: r.brand_color,
    openingHours: r.opening_hours,
    activeTables: tables.data.filter((t) => t.active).length,
    menuItems: menu.data.items.filter((i) => !i.archived_at).length,
    members: members.data.length,
  });
  if (isSetupComplete(steps)) return null;
  const done = steps.filter((s) => s.done).length;

  return (
    <section className="space-y-3 rounded-2xl border border-primary bg-card p-4">
      <h2 className="text-xl font-bold">
        Aan de slag ({done}/{steps.length})
      </h2>
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={s.id}>
            <Link
              to={s.to}
              className="flex min-h-12 items-center gap-3 rounded-xl bg-secondary px-4 text-secondary-foreground"
            >
              <span aria-hidden className="text-lg">
                {s.done ? "✅" : `${i + 1}.`}
              </span>
              <span className={s.done ? "text-muted-foreground line-through" : "font-semibold"}>
                {s.label}
              </span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            to="/dashboard/qr"
            className="flex min-h-12 items-center gap-3 rounded-xl bg-secondary px-4 text-secondary-foreground"
          >
            <span aria-hidden className="text-lg">
              {steps.length + 1}.
            </span>
            <span className="font-semibold">QR-codes downloaden voor de tafelcaddy's</span>
          </Link>
        </li>
      </ol>
    </section>
  );
}
