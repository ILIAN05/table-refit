import { Undo2 } from "lucide-react";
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
  hasOtherStation?: boolean;
  onStatus: (status: OrderStatus) => void;
  onCancel: () => void;
};

const URGENCY_STYLE = {
  normal: "",
  warn: "ring-2 ring-warning",
  alert: "ring-[3px] ring-destructive",
};
const TIMER_STYLE = {
  normal: "bg-secondary text-foreground",
  warn: "bg-warning/15 text-warning",
  alert: "bg-destructive text-destructive-foreground",
};

export function TicketCard({ ticket, now, warn, alert, role, busy, hasOtherStation, onStatus, onCancel }: Props) {
  const minutes = Math.max(0, Math.floor((now - new Date(ticket.created_at).getTime()) / 60_000));
  const urgency = ticket.status === "ready" ? "normal" : ticketUrgency(minutes, warn, alert);
  const next = NEXT_STATUS[ticket.status];
  const prev = PREVIOUS_STATUS[ticket.status];
  const canNext = next && (next !== "served" || role !== "kitchen");
  const time = new Date(ticket.created_at).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

  return (
    <article className={`rounded-3xl bg-card p-5 ${URGENCY_STYLE[urgency]}`}>
      <header className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-2xl font-bold tracking-tight text-card-foreground">Tafel {ticket.table_number}</p>
          <p className="text-sm text-muted-foreground">
            {time} · ronde {ticket.round_number}
          </p>
        </div>
        <span className={`rounded-full px-3.5 py-1.5 text-base font-bold tabular-nums ${TIMER_STYLE[urgency]}`}>{minutes} min</span>
      </header>
      {hasOtherStation && (
        <p className="mb-3 rounded-xl bg-warning/15 px-3 py-1.5 text-sm font-semibold text-warning">
          Gemengde ronde: bevat ook items van de andere afdeling. Status geldt voor de hele ronde.
        </p>
      )}

      <ul className="space-y-2">
        {ticket.items.map((i) => (
          <li key={i.id} className="text-xl leading-snug text-card-foreground">
            <span className="font-bold">{i.quantity}×</span> <span className="font-semibold">{i.name}</span>
            {i.options.length > 0 && <p className="pl-8 text-lg text-muted-foreground">{i.options.join(", ")}</p>}
            {i.note && <p className="mt-1.5 rounded-xl bg-secondary px-3 py-2 text-base font-semibold">{i.note}</p>}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex gap-2">
        {prev && (
          <Button variant="outline" className="h-14 px-4 text-base" disabled={busy} onClick={() => onStatus(prev)} aria-label="Eén stap terug">
            <Undo2 aria-hidden /> Terug
          </Button>
        )}
        {canNext && (
          <Button className="h-14 flex-1 text-base" disabled={busy} onClick={() => onStatus(next)}>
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
