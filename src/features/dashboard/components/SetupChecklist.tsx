import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useMembers } from "@/features/team/hooks";
import { useRestaurant, useTables } from "../hooks";
import { useMenu } from "../menu-hooks";
import { isSetupComplete, setupSteps } from "../setup-checklist";

/** Shown on "Vandaag" until a new restaurant has the basics in place. */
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
  const all = [
    ...steps,
    { id: "qr", label: "QR-codes downloaden", to: "/dashboard/qr", done: false },
  ];

  return (
    <section className="rounded-3xl bg-card p-6">
      <h2 className="text-xl font-bold">Aan de slag</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {done} van {all.length} klaar
      </p>
      <div className="mt-4 h-1.5 rounded-full bg-secondary" aria-hidden>
        <div
          className="h-1.5 rounded-full bg-primary"
          style={{ width: `${(done / all.length) * 100}%` }}
        />
      </div>
      <ol className="mt-4 space-y-1">
        {all.map((s, i) => (
          <li key={s.id}>
            <Link
              to={s.to}
              className="flex min-h-11 items-center gap-3 rounded-xl text-[15px] hover:bg-muted"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${s.done ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {s.done ? <Check className="h-4 w-4" aria-label="klaar" /> : i + 1}
              </span>
              <span className={s.done ? "text-muted-foreground line-through" : "font-semibold"}>
                {s.label}
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
