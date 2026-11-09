import type { TableStatus } from "../floor-logic";
import type { FloorTable } from "../types";

type Badge = { label: string; tone: "alert" | "warn" | "ok" | "muted" };

function badges(s: TableStatus): Badge[] {
  const list: Badge[] = [];
  if (s.callWaiter) list.push({ label: "Ober geroepen", tone: "alert" });
  if (s.bill) list.push({ label: `Rekening gevraagd${s.bill.payment ? ` – ${s.bill.payment === "cash" ? "cash" : "kaart"}` : ""}`, tone: "alert" });
  if (s.readyCount) list.push({ label: `Klaar om te serveren (${s.readyCount})`, tone: "ok" });
  if (s.awaitingConfirmation) list.push({ label: "Wacht op bevestiging", tone: "warn" });
  if (s.posProblemCount) list.push({ label: `Niet in kassa geraakt (${s.posProblemCount})`, tone: "warn" });
  if (s.unbookedCount) list.push({ label: `Nog in te boeken in kassa (${s.unbookedCount})`, tone: s.unbookedOverdue ? "warn" : "muted" });
  if (!list.length) list.push({ label: s.free ? "Vrij" : "Bezet", tone: "muted" });
  return list;
}

const TONES: Record<Badge["tone"], string> = {
  alert: "bg-destructive text-destructive-foreground",
  warn: "bg-warning text-warning-foreground",
  ok: "bg-primary text-primary-foreground",
  muted: "bg-secondary text-secondary-foreground",
};

function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
}

type Props = { table: FloorTable; status: TableStatus; now: number; onOpen: () => void };

export function TableCard({ table, status, now, onOpen }: Props) {
  const urgent = status.group <= 1;
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex min-h-36 flex-col gap-3 rounded-2xl border-2 bg-card p-4 text-left text-card-foreground transition-colors active:bg-secondary ${
        urgent ? "border-primary" : status.unbookedOverdue || status.posProblemCount ? "border-warning" : "border-border"
      } ${status.free ? "opacity-70" : ""}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-3xl font-bold">Tafel {table.number}</span>
        {table.session && <span className="text-sm text-muted-foreground">{minutesSince(table.session.opened_at, now)} min</span>}
      </div>
      {table.area && <span className="-mt-2 text-sm text-muted-foreground">{table.area}</span>}
      <div className="flex flex-wrap gap-2">
        {badges(status).map((b) => (
          <span key={b.label} className={`rounded-full px-3 py-1 text-sm font-semibold ${TONES[b.tone]}`}>
            {b.label}
          </span>
        ))}
      </div>
      {status.unbookedOverdue && <span className="text-sm font-semibold text-warning">Let op: al meer dan 10 min niet ingeboekt</span>}
    </button>
  );
}
