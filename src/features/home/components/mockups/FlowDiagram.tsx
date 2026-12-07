import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LogoMark } from "../layout/Logo";

function Node({
  title,
  text,
  strong = false,
  className,
}: {
  title: string;
  text?: string;
  strong?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[16px] px-4 py-3.5",
        strong ? "bg-site-dark text-white" : "bg-background ring-1 ring-site-line",
        className,
      )}
    >
      <p className="text-[15px] font-semibold leading-tight">{title}</p>
      {text && (
        <p
          className={cn(
            "mt-1 text-[13px] leading-snug",
            strong ? "text-white/70" : "text-site-muted",
          )}
        >
          {text}
        </p>
      )}
    </div>
  );
}

const LANES = [
  { title: "Keukenscherm", text: "Ticket per tafel" },
  { title: "Zaaloverzicht", text: "Klaar, ober, rekening" },
  { title: "Kassa", text: "Bestelling per tafel" },
];

const ROW = ["row-start-1", "row-start-2", "row-start-3"];

function Connector({
  dir,
  delay,
  className,
}: {
  dir: "h" | "v";
  delay: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn("site-connector", `site-connector--${dir}`, className)}
      style={{ "--delay": `${delay}s` } as CSSProperties}
    />
  );
}

/** One input (the guest's table), one processor (Table ReFit), three lanes. Pulses run three rounds. */
export function FlowDiagram({ footer, className }: { footer?: ReactNode; className?: string }) {
  return (
    <div
      role="img"
      aria-label="Schema: de QR-code van de tafel stuurt de bestelling naar Table ReFit, dat ze doorgeeft aan het keukenscherm, het zaaloverzicht en de kassa."
      className={cn("site-diagram rounded-[20px] bg-site-surface p-5 sm:p-8", className)}
    >
      {/* phone and up: a row; below 640: a column */}
      <div
        aria-hidden
        className="hidden items-center gap-y-3 sm:grid sm:grid-cols-[minmax(0,1fr)_32px_minmax(0,1fr)_32px_minmax(0,1.15fr)] sm:grid-rows-3"
      >
        <Node
          title="Gast aan tafel 4"
          text="Scant en bestelt"
          className="col-start-1 row-span-3 row-start-1"
        />
        <Connector dir="h" delay={0} className="col-start-2 row-start-2" />
        <div className="col-start-3 row-span-3 row-start-1 flex h-full flex-col justify-center rounded-[16px] bg-site-dark px-4 py-5 text-white">
          <LogoMark className="text-white" />
          <p className="mt-3 text-[15px] font-semibold leading-tight">Table ReFit</p>
          <p className="mt-1 text-[13px] leading-snug text-white/70">
            Controleert tafel, uren en voorraad
          </p>
        </div>
        {LANES.map((l, i) => (
          <Connector
            key={`c-${l.title}`}
            dir="h"
            delay={0.9 + i * 0.25}
            className={cn("col-start-4", ROW[i])}
          />
        ))}
        {LANES.map((l, i) => (
          <Node key={l.title} title={l.title} text={l.text} className={cn("col-start-5", ROW[i])} />
        ))}
      </div>

      <div aria-hidden className="flex flex-col items-stretch sm:hidden">
        <Node title="Gast aan tafel 4" text="Scant en bestelt" />
        <Connector dir="v" delay={0} className="mx-auto h-6" />
        <Node strong title="Table ReFit" text="Controleert tafel, uren en voorraad" />
        <Connector dir="v" delay={0.9} className="mx-auto h-6" />
        <div className="grid gap-2">
          {LANES.map((l) => (
            <Node key={l.title} title={l.title} text={l.text} />
          ))}
        </div>
      </div>
      {footer}
    </div>
  );
}
