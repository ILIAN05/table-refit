import { Button } from "@/components/ui/button";
import type { MemberRole, OrderStatus, Ticket } from "../api";
import { NEXT_STATUS, PREVIOUS_STATUS, ticketUrgency } from "../logic";
import { NEXT_LABELS } from "../texts";

type Props = {
  ticket: Ticket;
  now: number;
  warn: number;
  alert: number;
  role: MemberRole;
  busy: boolean;
  onStatus: (status: OrderStatus) => void;
  onCancel: () => void;
};

const URGENCY_STYLE = {
  normal: "border-border",
  warn: "border-warning ring-2 ring-warning",
  alert: "border-destructive ring-4 ring-destructive",
};
const TIMER_STYLE = {
  normal: "bg-muted text-muted-foreground",
  warn: "bg-warning text-warning-foreground",
  alert: "bg-destructive text-destructive-foreground",
};

export function TicketCard({ ticket, now, warn, alert, role, busy, onStatus, onCancel }: Props) {
  const minutes = Math.max(0, Math.floor((now - new Date(ticket.created_at).getTime()) / 60_000));
  const urgency = ticket.status === "ready" ? "normal" : ticketUrgency(minutes, warn, alert);
  const next = NEXT_STATUS[ticket.status];
  const prev = PREVIOUS_STATUS[ticket.status];
  const canNext = next && (next !== "served" || role !== "kitchen");
  const time = new Date(ticket.created_at).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

  return (
    <article className={`rounded-2xl border-2 bg-card p-4 ${URGENCY_STYLE[urgency]}`}>
      <header className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-extrabold text-card-foreground">Tafel {ticket.table_number}</p>
          <p className="text-sm text-muted-foreground">
            {time} · ronde {ticket.round_number}
          </p>
        </div>
        <span className={`rounded-xl px-3 py-1.5 text-lg font-bold tabular-nums ${TIMER_STYLE[urgency]}`}>{minutes} min</span>
      </header>

      <ul className="space-y-2">
        {ticket.items.map((i) => (
          <li key={i.id} className="text-xl leading-snug text-card-foreground">
            <span className="font-extrabold">{i.quantity}×</span> <span className="font-semibold">{i.name}</span>
            {i.options.length > 0 && <p className="pl-8 text-lg text-muted-foreground">{i.options.join(", ")}</p>}
            {i.note && <p className="pl-8 text-lg font-semibold text-warning">⚠ {i.note}</p>}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2">
        {prev && (
          <Button variant="outline" className="h-14 px-4 text-base" disabled={busy} onClick={() => onStatus(prev)} aria-label="Eén stap terug">
            ↶ Terug
          </Button>
        )}
        {canNext && (
          <Button className="h-14 flex-1 text-lg font-bold" disabled={busy} onClick={() => onStatus(next)}>
            {NEXT_LABELS[ticket.status as keyof typeof NEXT_LABELS]}
          </Button>
        )}
        <Button variant="ghost" className="h-14 px-3 text-base text-destructive" disabled={busy} onClick={onCancel}>
          Annuleren
        </Button>
      </div>
    </article>
  );
}
