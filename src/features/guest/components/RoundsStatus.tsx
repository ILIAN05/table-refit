import type { Visit } from "../types";
import { useLang } from "../useGuestLang";
import { StatusBadge } from "./StatusBadge";

/** Compact live status of every round in this visit. */
export function RoundsStatus({ visit, onOpenOverview }: { visit: Visit | undefined; onOpenOverview: () => void }) {
  const { t } = useLang();
  const rounds = visit?.rounds ?? [];
  if (rounds.length === 0) return null;
  return (
    <section className="rounded-2xl border border-border bg-card p-4" aria-live="polite">
      <ul className="space-y-2">
        {rounds.map((r) => (
          <li key={r.order_id} className="flex items-center justify-between gap-2">
            <span className="font-medium text-card-foreground">
              {t.round} {r.round_number}
            </span>
            <StatusBadge round={r} />
          </li>
        ))}
      </ul>
      <button type="button" onClick={onOpenOverview} className="mt-3 h-12 w-full rounded-xl bg-secondary font-semibold text-secondary-foreground">
        {t.overviewButton}
      </button>
    </section>
  );
}
