import { cn } from "@/lib/utils";
import { StatusScreen } from "./GuestScreens";
import { KitchenTicket } from "./KitchenBoard";
import { FloorCard } from "./FloorOverview";
import type { FloorTableData, TicketData } from "./demo-data";

/** The guest's bill question, with card chosen. Texts are the guest app's own. */
export function BillScreen() {
  return (
    <div className="relative h-[560px]">
      <StatusScreen status="Geserveerd" toast={null} />
      <div className="absolute inset-0 bg-black/40" />
      <div className="site-rise absolute inset-x-0 bottom-0 rounded-t-[26px] bg-white px-5 pb-5 pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#e5e5e5]" />
        <p className="text-[17px] font-bold tracking-tight">Rekening vragen</p>
        <p className="mt-1 text-[12px] leading-snug text-[#6b6b6b]">
          Wil je de rekening vragen? Een ober komt naar je tafel.
        </p>
        <p className="mt-4 text-[13px] font-semibold">Hoe wil je betalen? (optioneel)</p>
        <div className="mt-2 grid grid-cols-2 gap-2 text-[13px] font-semibold">
          <span className="flex h-11 items-center justify-center rounded-full border border-[#e5e5e5]">
            Contant
          </span>
          <span className="flex h-11 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
            Kaart
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-[14px] font-semibold">
          <span className="flex h-12 items-center justify-center rounded-full bg-[#f2f2f2]">
            Annuleren
          </span>
          <span className="flex h-12 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
            Bevestigen
          </span>
        </div>
      </div>
    </div>
  );
}

/** One column of the kitchen screen with its tickets; the newest one rises in. */
export function KitchenColumn({
  title,
  tickets,
  fresh,
}: {
  title: string;
  tickets: TicketData[];
  fresh?: number;
}) {
  return (
    <div className="app-ui w-full rounded-[24px] bg-[#f2f2f2] p-3 text-[#0a0a0a]">
      <p className="flex items-center justify-between px-1 pb-2.5 text-[14px] font-bold">
        {title}
        <span className="rounded-full bg-white px-2 py-0.5 text-[12px] tabular-nums">
          {tickets.length}
        </span>
      </p>
      <div className="space-y-2.5">
        {tickets.map((t) => (
          <KitchenTicket
            key={`${t.table}-${t.round}`}
            ticket={t}
            className={cn(t.table === fresh && "site-rise")}
          />
        ))}
      </div>
    </div>
  );
}

/** The staff confirmation before a table visit is closed. */
export function CloseTableCard() {
  return (
    <div className="app-ui site-rise w-full rounded-[24px] bg-white p-5 text-[#0a0a0a] shadow-[0_24px_48px_-24px_rgba(10,10,10,0.35)] ring-1 ring-black/5">
      <p className="text-[20px] font-bold tracking-tight">Tafel 4 afsluiten?</p>
      <p className="mt-1.5 text-[13px] leading-snug text-[#6b6b6b]">
        Het bezoek wordt afgesloten. De volgende scan start een nieuw bezoek. Open verzoeken worden
        afgehandeld.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2 text-[14px] font-semibold">
        <span className="flex h-12 items-center justify-center rounded-full border border-[#e5e5e5]">
          Terug
        </span>
        <span className="flex h-12 items-center justify-center rounded-full bg-[#0a0a0a] text-white">
          Tafel afsluiten
        </span>
      </div>
    </div>
  );
}

const TABLE_2: FloorTableData = {
  number: 2,
  area: "Zaal",
  minutes: 31,
  look: "busy",
  badges: [{ label: "Bezet", tone: "muted" }],
};
const TABLE_6: FloorTableData = {
  number: 6,
  area: "Zaal",
  look: "free",
  badges: [{ label: "Vrij", tone: "muted" }],
};

/** Table 4 on top of the floor overview, two quieter tables under it. */
export function FloorStack({ first }: { first: FloorTableData }) {
  return (
    <div className="grid w-full grid-cols-2 gap-2.5 rounded-[24px] bg-[#f2f2f2] p-3">
      <FloorCard key={first.badges[0]!.label} table={first} className="site-rise col-span-2" />
      <FloorCard table={TABLE_2} />
      <FloorCard table={TABLE_6} />
    </div>
  );
}
