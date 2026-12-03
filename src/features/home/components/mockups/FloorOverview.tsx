import { cn } from "@/lib/utils";
import { DEMO_RESTAURANT, FLOOR_TABLES, type FloorTableData } from "./demo-data";

// Same rules as the staff view: black = someone must go now, outlined = something to do.
const CARD = {
  urgent: "bg-[#0a0a0a] text-white",
  attention: "bg-white ring-2 ring-[#0a0a0a]",
  busy: "bg-white",
  free: "bg-transparent text-[#6b6b6b] ring-1 ring-[#e3e3e3]",
};

function badgeClass(look: FloorTableData["look"], tone: FloorTableData["badges"][number]["tone"]) {
  if (look === "urgent") return "bg-white/15 text-white";
  if (tone === "warn") return "bg-warning text-white";
  if (tone === "alert" || tone === "ok") return "bg-[#0a0a0a] text-white";
  return "bg-[#f2f2f2] text-[#0a0a0a]";
}

/** One table on the floor overview: number, area, minutes and what needs doing. */
export function FloorCard({ table: t, className }: { table: FloorTableData; className?: string }) {
  return (
    <div
      className={cn(
        "app-ui flex min-h-[124px] flex-col gap-2 rounded-[22px] p-4",
        CARD[t.look],
        className,
      )}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[28px] font-bold leading-none tracking-[-0.03em]">{t.number}</span>
        {t.minutes !== undefined && <span className="text-[12px] opacity-75">{t.minutes} min</span>}
      </div>
      <span className="-mt-1 text-[12px] opacity-75">{t.area}</span>
      <div className="mt-auto flex flex-wrap gap-1">
        {t.badges.map((b) => (
          <span
            key={b.label}
            className={cn(
              "rounded-full px-2 py-1 text-[11px] font-semibold",
              badgeClass(t.look, b.tone),
            )}
          >
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The floor overview for waiters, sorted by urgency. */
export function FloorOverview() {
  return (
    <div className="app-ui flex h-full flex-col bg-[#f7f7f7] text-[#0a0a0a]">
      <div className="flex items-center gap-3 border-b border-[#ececec] bg-white px-5 py-3">
        <p className="text-[17px] font-bold tracking-tight">Zaal</p>
        <span className="text-[13px] text-[#6b6b6b]">{DEMO_RESTAURANT}</span>
        <div className="ml-auto flex items-center gap-2 text-[12px] font-semibold">
          <span className="rounded-full bg-[#f2f2f2] px-3 py-2">In te boeken (1)</span>
          <span className="hidden rounded-full border border-[#e5e5e5] px-3 py-2 sm:inline">
            Geluid aan
          </span>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-2 content-start gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4">
        {FLOOR_TABLES.map((t) => (
          <FloorCard key={t.number} table={t} />
        ))}
      </div>
    </div>
  );
}
