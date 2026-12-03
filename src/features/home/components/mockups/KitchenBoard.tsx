import { cn } from "@/lib/utils";
import { KITCHEN_COLUMNS, type TicketData } from "./demo-data";

// The kitchen's own urgency colours: amber after the warn threshold, red after the alert one.
const RING = { normal: "", warn: "ring-2 ring-warning", alert: "ring-[3px] ring-destructive" };
const TIMER = {
  normal: "bg-[#f2f2f2] text-[#0a0a0a]",
  warn: "bg-warning/15 text-warning",
  alert: "bg-destructive text-white",
};

/** One kitchen ticket, as on the kitchen screen. */
export function KitchenTicket({
  ticket,
  compact = false,
  className,
}: {
  ticket: TicketData;
  compact?: boolean | undefined;
  className?: string | undefined;
}) {
  return (
    <article
      className={cn(
        "app-ui rounded-[22px] bg-white text-[#0a0a0a]",
        compact ? "p-4" : "p-4",
        RING[ticket.urgency],
        className,
      )}
    >
      <header className="mb-2.5 flex items-start justify-between gap-2">
        <div>
          <p className={cn("font-bold tracking-tight", compact ? "text-[19px]" : "text-[20px]")}>
            Tafel {ticket.table}
          </p>
          <p className="text-[12px] text-[#6b6b6b]">
            {ticket.time} · ronde {ticket.round}
          </p>
        </div>
        <span
          className={cn(
            "rounded-full px-2.5 py-1 text-[13px] font-bold tabular-nums",
            TIMER[ticket.urgency],
          )}
        >
          {ticket.minutes} min
        </span>
      </header>
      <ul className="space-y-1.5">
        {ticket.items.map((i) => (
          <li key={i.name} className="text-[15px] leading-snug">
            <span className="font-bold">{i.qty}×</span>{" "}
            <span className="font-semibold">{i.name}</span>
            {i.options && <p className="pl-6 text-[13px] text-[#6b6b6b]">{i.options}</p>}
            {i.note && (
              <p className="mt-1 rounded-xl bg-[#f2f2f2] px-2.5 py-1.5 text-[12px] font-semibold">
                {i.note}
              </p>
            )}
          </li>
        ))}
      </ul>
      {!compact && (
        <div className="mt-3 flex gap-2">
          {ticket.action ? (
            <span className="flex h-10 flex-1 items-center justify-center rounded-full bg-[#0a0a0a] text-[13px] font-semibold text-white">
              {ticket.action}
            </span>
          ) : (
            <span className="flex h-10 flex-1 items-center justify-center rounded-full border border-[#e5e5e5] text-[13px] font-semibold">
              Terug
            </span>
          )}
          <span className="flex h-10 items-center px-2 text-[13px] font-semibold text-destructive">
            Annuleren
          </span>
        </div>
      )}
    </article>
  );
}

/** The kitchen screen: three steps side by side, tickets sorted by time. */
export function KitchenBoard() {
  return (
    <div className="app-ui flex h-full flex-col bg-[#f7f7f7] text-[#0a0a0a]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#ececec] bg-white px-5 py-3">
        <p className="text-[17px] font-bold tracking-tight">Keuken</p>
        <div className="flex rounded-full bg-[#f2f2f2] p-1 text-[12px] font-semibold">
          <span className="rounded-full bg-white px-3 py-1.5 shadow-sm">Alles</span>
          <span className="px-3 py-1.5 text-[#6b6b6b]">Keuken</span>
          <span className="px-3 py-1.5 text-[#6b6b6b]">Bar</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-[12px] font-semibold">
          <span className="hidden rounded-full bg-[#f2f2f2] px-3 py-2 sm:inline">
            Uitverkocht beheren
          </span>
          <span className="rounded-full border border-[#e5e5e5] px-3 py-2">Bestellen pauzeren</span>
        </div>
      </div>
      <div className="grid grid-cols-1 flex-1 gap-4 p-4 md:grid-cols-3">
        {KITCHEN_COLUMNS.map((col, i) => (
          <section key={col.title} className={cn("min-w-0", i > 0 && "hidden md:block")}>
            <div className="mb-3 flex items-baseline gap-2 px-1">
              <p className="text-[15px] font-bold">{col.title}</p>
              <span className="rounded-full bg-white px-2 py-0.5 text-[12px] font-semibold">
                {col.tickets.length}
              </span>
              <span className="ml-auto text-[12px] text-[#6b6b6b]">{col.hint}</span>
            </div>
            <div className="space-y-3">
              {col.tickets.map((t) => (
                <KitchenTicket key={`${t.table}-${t.round}`} ticket={t} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
