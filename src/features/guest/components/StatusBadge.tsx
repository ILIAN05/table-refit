import type { VisitRound } from "../types";
import { useLang } from "../useGuestLang";

const STYLES: Record<string, string> = {
  new: "bg-secondary text-secondary-foreground",
  in_preparation: "bg-accent text-accent-foreground",
  ready: "bg-primary text-primary-foreground",
  served: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/20 text-destructive",
};

export function StatusBadge({ round }: { round: VisitRound }) {
  const { t } = useLang();
  const label = round.needs_confirmation ? t.awaitingConfirmation : t[`status_${round.status}`];
  return <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STYLES[round.status]}`}>{label}</span>;
}
