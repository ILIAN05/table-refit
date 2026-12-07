import { cn } from "@/lib/utils";
import { DASHBOARD_NAV, DEMO_RESTAURANT } from "./demo-data";

const ROWS = [
  {
    name: "Stoofvlees met frietjes",
    price: "€ 21,50",
    allergens: 3,
    langs: "NL · FR · EN",
    on: true,
  },
  {
    name: "Steak frites",
    price: "€ 26,00",
    allergens: 0,
    langs: "NL · FR · EN",
    on: true,
    options: "7 keuzes",
  },
  { name: "Vol-au-vent", price: "€ 20,00", allergens: 4, langs: "NL · FR · EN", on: true },
  {
    name: "Konijn met pruimen",
    price: "€ 24,00",
    allergens: 3,
    langs: "NL · FR · EN",
    on: false,
    soldOut: true,
  },
  { name: "Spareribs", price: "€ 23,00", allergens: 4, langs: "NL · FR · EN", on: true },
];

function Switch({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "flex h-5 w-9 items-center rounded-full p-0.5",
        on ? "bg-[#0a0a0a]" : "bg-[#e3e3e3]",
      )}
    >
      <span className={cn("h-4 w-4 rounded-full bg-white", on && "translate-x-4")} />
    </span>
  );
}

/** The owner's dashboard with the menu manager open. */
export function DashboardMenu() {
  return (
    <div className="app-ui flex h-full bg-white text-[#0a0a0a]">
      <aside className="hidden w-[188px] shrink-0 flex-col gap-0.5 border-r border-[#ececec] p-3 md:flex">
        <p className="px-2 pb-3 pt-1 text-[15px] font-bold tracking-tight">{DEMO_RESTAURANT}</p>
        {DASHBOARD_NAV.map((label) => (
          <span
            key={label}
            className={cn(
              "rounded-xl px-3 py-2 text-[13px] font-semibold",
              label === "Menu" ? "bg-[#f2f2f2]" : "text-[#6b6b6b]",
            )}
          >
            {label}
          </span>
        ))}
      </aside>
      <div className="min-w-0 flex-1 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <p className="mr-auto text-[22px] font-bold tracking-tight">Menu</p>
          <span className="rounded-full bg-[#f2f2f2] px-3 py-2 text-[12px] font-semibold">
            Importeren (CSV)
          </span>
          <span className="rounded-full bg-[#0a0a0a] px-3 py-2 text-[12px] font-semibold text-white">
            Nieuw gerecht
          </span>
        </div>
        <div className="mt-4 rounded-[20px] bg-[#f7f7f7] p-3">
          <div className="flex items-center justify-between px-2 pb-2">
            <p className="text-[14px] font-bold">Hoofdgerechten</p>
            <span className="text-[12px] text-[#6b6b6b]">Keuken</span>
          </div>
          <ul className="space-y-1.5">
            {ROWS.map((r) => (
              <li key={r.name} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5">
                <span aria-hidden className="grid grid-cols-2 gap-[3px] opacity-35">
                  {Array.from({ length: 6 }, (_, i) => (
                    <span key={i} className="h-[3px] w-[3px] rounded-full bg-[#0a0a0a]" />
                  ))}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{r.name}</p>
                  <p className="text-[11px] text-[#6b6b6b]">
                    {r.langs} · {r.allergens} allergenen{r.options ? ` · ${r.options}` : ""}
                  </p>
                </div>
                {r.soldOut && (
                  <span className="hidden rounded-full bg-[#f2f2f2] px-2 py-1 text-[11px] font-semibold sm:inline">
                    Uitverkocht
                  </span>
                )}
                <span className="w-16 text-right text-[13px] font-semibold tabular-nums">
                  {r.price}
                </span>
                <Switch on={r.on} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
