import type { TableStatus } from "../floor-logic";
import type { FloorTable } from "../types";

type Badge = { label: string; tone: "alert" | "warn" | "ok" | "muted" };

function badges(s: TableStatus): Badge[] {
  const list: Badge[] = [];
  if (s.callWaiter) list.push({ label: "Ober geroepen", tone: "alert" });
  if (s.bill)
    list.push({
      label: `Rekening${s.bill.payment ? ` · ${s.bill.payment === "cash" ? "contant" : "kaart"}` : ""}`,
      tone: "alert",
    });
  if (s.readyCount) list.push({ label: `${s.readyCount} klaar om te serveren`, tone: "ok" });
  if (s.awaitingConfirmation) list.push({ label: "Bevestigen", tone: "alert" });
  if (s.posProblemCount)
    list.push({ label: `Niet in kassa geraakt (${s.posProblemCount})`, tone: "warn" });
  if (s.unbookedCount)
    list.push({
      label: `In te boeken in kassa (${s.unbookedCount})`,
      tone: s.unbookedOverdue ? "warn" : "muted",
    });
  if (s.closable) list.push({ label: "Alles geserveerd · afsluiten?", tone: "warn" });
  if (!list.length) list.push({ label: s.free ? "Vrij" : "Bezet", tone: "muted" });
  return list;
}

type Look = "urgent" | "attention" | "busy" | "free";

/** Black = someone must go now; outlined = something to do; white = occupied; faded = free. */
function lookOf(s: TableStatus): Look {
  if (s.callWaiter || s.bill || s.awaitingConfirmation) return "urgent";
  if (s.readyCount || s.unbookedOverdue || s.posProblemCount || s.closable) return "attention";
  return s.free ? "free" : "busy";
}

const CARD: Record<Look, string> = {
  urgent: "bg-primary text-primary-foreground",
  attention: "bg-card text-card-foreground ring-2 ring-primary",
  busy: "bg-card text-card-foreground",
  free: "bg-transparent text-muted-foreground ring-1 ring-border",
};

function badgeClass(look: Look, tone: Badge["tone"]) {
  if (look === "urgent") return "bg-white/15 text-primary-foreground";
  if (tone === "warn") return "bg-warning text-warning-foreground";
  if (tone === "alert") return "bg-primary text-primary-foreground";
  return "bg-secondary text-secondary-foreground";
}

function minutesSince(iso: string, now: number) {
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
}

type Props = { table: FloorTable; status: TableStatus; now: number; onOpen: () => void };

export function TableCard({ table, status, now, onOpen }: Props) {
  const look = lookOf(status);
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex min-h-32 flex-col gap-3 rounded-3xl p-4 text-left transition-transform active:scale-[0.98] ${CARD[look]}`}
    >
      <div className="flex w-full items-baseline justify-between gap-2">
        <span className="text-3xl font-bold tracking-[-0.03em]">
          <span className="sr-only">Tafel </span>
          {table.number}
        </span>
        {table.session && (
          <span className="text-sm opacity-75">
            {minutesSince(table.session.opened_at, now)} min
          </span>
        )}
      </div>
      {table.area && <span className="-mt-2 text-sm opacity-75">{table.area}</span>}
      <div className="mt-auto flex flex-wrap gap-1.5">
        {badges(status).map((b) => (
          <span
            key={b.label}
            className={`rounded-full px-2.5 py-1 text-[13px] font-semibold ${badgeClass(look, b.tone)}`}
          >
            {b.label}
          </span>
        ))}
      </div>
    </button>
  );
}
