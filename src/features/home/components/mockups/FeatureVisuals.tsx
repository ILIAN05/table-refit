import { cn } from "@/lib/utils";
import { QrTag } from "./QrTag";

/** Small fragments of the real screens, for feature cards. */

export function ServiceRequestsVisual() {
  return (
    <div className="app-ui grid w-full max-w-[340px] grid-cols-2 gap-2.5">
      {[
        { n: 3, area: "Zaal", min: "52 min", badge: "Ober geroepen" },
        { n: 8, area: "Terras", min: "71 min", badge: "Rekening · kaart" },
      ].map((t) => (
        <div
          key={t.n}
          className="flex min-h-[118px] flex-col gap-1.5 rounded-[20px] bg-[#0a0a0a] p-3.5 text-white"
        >
          <div className="flex items-baseline justify-between">
            <span className="text-[26px] font-bold leading-none tracking-[-0.03em]">{t.n}</span>
            <span className="text-[11px] opacity-75">{t.min}</span>
          </div>
          <span className="text-[11px] opacity-75">{t.area}</span>
          <span className="mt-auto w-fit rounded-full bg-white/15 px-2 py-1 text-[11px] font-semibold">
            {t.badge}
          </span>
        </div>
      ))}
    </div>
  );
}

export function SoldOutVisual() {
  const rows = [
    { name: "Stoofvlees met frietjes", on: true },
    { name: "Konijn met pruimen", on: false },
    { name: "Dame blanche", on: true },
  ];
  return (
    <ul className="app-ui w-full max-w-[300px] space-y-1.5">
      {rows.map((r) => (
        <li
          key={r.name}
          className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-[13px]"
        >
          <span className={cn("font-semibold", !r.on && "text-[#9a9a9a] line-through")}>
            {r.name}
          </span>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] font-semibold",
              r.on ? "bg-[#f2f2f2]" : "bg-[#0a0a0a] text-white",
            )}
          >
            {r.on ? "Beschikbaar" : "Uitverkocht"}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function StockVisual() {
  const rows = [
    { name: "Steak witblauw 250 g", qty: "4 st", low: true },
    { name: "Frieten", qty: "6,5 kg", low: false },
    { name: "Duvel 33 cl", qty: "18 fles", low: false },
  ];
  return (
    <ul className="app-ui w-full max-w-[300px] space-y-1.5">
      {rows.map((r) => (
        <li
          key={r.name}
          className="flex items-center justify-between gap-3 rounded-2xl bg-white px-3.5 py-2.5 text-[13px]"
        >
          <span className="font-semibold">{r.name}</span>
          <span className="flex items-center gap-2 tabular-nums">
            {r.low && (
              <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-semibold text-warning">
                Laag
              </span>
            )}
            {r.qty}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The guest page in a restaurant's own colour, beside its engraved QR code. */
export function BrandVisual() {
  const green = "#1f5c46";
  return (
    <div className="flex w-full max-w-[320px] items-center gap-3 sm:gap-4">
      <QrTag className="w-[88px] shrink-0 rounded-[12px] sm:w-[104px] sm:rounded-[14px]" />
      <div className="app-ui min-w-0 flex-1 space-y-2 rounded-[18px] bg-white p-3">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[13px] font-bold text-white"
            style={{ background: green }}
          >
            D
          </span>
          <span className="text-[13px] font-bold leading-tight">
            Demobistro
            <span className="block text-[11px] font-normal text-[#6b6b6b]">Tafel 4</span>
          </span>
        </div>
        <span
          className="flex h-9 items-center justify-center whitespace-nowrap rounded-full px-2 text-[11px] font-semibold text-white"
          style={{ background: green }}
        >
          Bestelling plaatsen
        </span>
      </div>
    </div>
  );
}
