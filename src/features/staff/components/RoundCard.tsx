import { Button } from "@/components/ui/button";
import { PosOrderStatus } from "@/features/pos";
import { POS_WARNING_MINUTES } from "../floor-logic";
import { STATUS_LABELS } from "../texts";
import type { DetailRound } from "../types";

const time = (iso: string) => new Date(iso).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

type Props = {
  round: DetailRound;
  now: number;
  busy: boolean;
  onServed: () => void;
  onConfirm: () => void;
  onReject: () => void;
  onPos: (booked: boolean) => void;
  onRetryPos: () => void;
};

export function RoundCard({ round, now, busy, onServed, onConfirm, onReject, onPos, onRetryPos }: Props) {
  const cancelled = round.status === "cancelled";
  const overdue = !cancelled && !round.pos_booked_at && now - new Date(round.created_at).getTime() >= POS_WARNING_MINUTES * 60_000;
  return (
    <section className={`space-y-3 rounded-2xl border border-border bg-card p-4 ${cancelled ? "opacity-60" : ""}`}>
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-bold">
          Ronde {round.round_number} · {time(round.created_at)}
          {round.by_staff && <span className="ml-2 text-sm font-normal text-muted-foreground">(door personeel)</span>}
        </h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">
          {round.needs_confirmation && !cancelled ? "Wacht op bevestiging" : STATUS_LABELS[round.status]}
        </span>
      </header>
      <ul className="space-y-1 text-base">
        {(round.items ?? []).map((item, i) => (
          <li key={i}>
            <span className="font-semibold">{item.quantity}× {item.name}</span>
            {item.options.length > 0 && <span className="text-muted-foreground"> – {item.options.map((o) => o.name).join(", ")}</span>}
            {item.note && <p className="text-sm italic text-warning">“{item.note}”</p>}
          </li>
        ))}
      </ul>
      {cancelled && round.cancel_reason && <p className="text-sm text-muted-foreground">Reden: {round.cancel_reason}</p>}
      {!cancelled && (
        <div className="flex flex-wrap gap-2">
          {round.needs_confirmation ? (
            <>
              <Button className="h-12 flex-1" disabled={busy} onClick={onConfirm}>Bevestigen</Button>
              <Button variant="destructive" className="h-12 flex-1" disabled={busy} onClick={onReject}>Weigeren</Button>
            </>
          ) : (
            round.status === "ready" && <Button className="h-12 flex-1" disabled={busy} onClick={onServed}>Geserveerd</Button>
          )}
          {round.pos_booked_at ? (
            <Button variant="outline" className="h-12 flex-1" disabled={busy} onClick={() => onPos(false)}>
              Ingeboekt om {time(round.pos_booked_at)} · ongedaan maken
            </Button>
          ) : (
            <Button variant={overdue ? "default" : "secondary"} className="h-12 flex-1" disabled={busy} onClick={() => onPos(true)}>
              Ingeboekt in kassa
            </Button>
          )}
        </div>
      )}
      <PosOrderStatus order={round} busy={busy} onRetry={onRetryPos} />
      {overdue && <p className="text-sm font-semibold text-warning">Nog niet ingeboekt in de kassa (meer dan 10 min)</p>}
    </section>
  );
}
