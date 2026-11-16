import { Button } from "@/components/ui/button";
import { POS_WARNING_MINUTES } from "../floor-logic";
import type { BookingRound, BookingTable } from "../types";

const time = (iso: string) =>
  new Date(iso).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });
const minutes = (iso: string, now: number) =>
  Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));

type Props = {
  tables: BookingTable[];
  now: number;
  busy: boolean;
  onBook: (orderId: string) => void;
  onBookTable: (orderIds: string[]) => void;
};

/**
 * One list of everything that still has to go into the till, so the waiter can type it from the
 * till itself instead of opening every table. No amounts: the till calculates those.
 */
export function BookingQueue({ tables, now, busy, onBook, onBookTable }: Props) {
  if (!tables.length) {
    return (
      <div className="rounded-3xl bg-card p-8 text-center">
        <p className="text-xl font-bold">Alles is ingeboekt</p>
        <p className="mt-1 text-muted-foreground">Nieuwe bestellingen verschijnen hier vanzelf.</p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      {tables.map((table) => (
        <section key={table.table_id} className="rounded-3xl bg-card p-4 sm:p-5">
          <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-2xl font-bold tracking-[-0.03em]">Tafel {table.number}</h2>
            <span className="text-sm text-muted-foreground">
              {table.rounds.length === 1 ? "1 ronde" : `${table.rounds.length} rondes`}
            </span>
          </header>
          <div className="space-y-3">
            {table.rounds.map((round) => (
              <Round key={round.order_id} round={round} now={now} busy={busy} onBook={onBook} />
            ))}
          </div>
          {table.rounds.length > 1 && (
            <Button
              variant="outline"
              className="mt-3 h-14 w-full text-base"
              disabled={busy}
              onClick={() => onBookTable(table.rounds.map((r) => r.order_id))}
            >
              Alle {table.rounds.length} rondes ingeboekt
            </Button>
          )}
        </section>
      ))}
    </div>
  );
}

function Round({
  round,
  now,
  busy,
  onBook,
}: {
  round: BookingRound;
  now: number;
  busy: boolean;
  onBook: (id: string) => void;
}) {
  const waiting = minutes(round.created_at, now);
  const overdue = waiting >= POS_WARNING_MINUTES;
  return (
    <article
      className={`rounded-2xl border p-4 ${overdue ? "border-warning bg-warning/10" : "border-border"}`}
    >
      <header className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">
          Ronde {round.round_number} · {time(round.created_at)}
        </span>
        <span
          className={`text-sm font-semibold tabular-nums ${overdue ? "text-warning" : "text-muted-foreground"}`}
        >
          {waiting} min
        </span>
      </header>
      <ul className="space-y-1.5 text-lg">
        {round.items.map((item) => (
          <li key={item.id}>
            <span className="font-bold">{item.quantity}×</span>{" "}
            <span className="font-semibold">{item.name}</span>
            {item.options.length > 0 && (
              <span className="text-muted-foreground"> – {item.options.join(", ")}</span>
            )}
            {item.note && <p className="text-base italic text-muted-foreground">“{item.note}”</p>}
          </li>
        ))}
      </ul>
      {round.pos_push_status === "failed" && (
        <p className="mt-2 text-sm font-semibold text-warning">
          Niet automatisch in de kassa geraakt – tik ze zelf in.
        </p>
      )}
      <Button
        className="mt-3 h-14 w-full text-base"
        disabled={busy}
        onClick={() => onBook(round.order_id)}
      >
        Ingeboekt in kassa
      </Button>
    </article>
  );
}
