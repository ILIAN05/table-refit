import { cn } from "@/lib/utils";
import {
  DEMO_RESTAURANT,
  DEMO_TABLE,
  MAINS,
  ORDER_LINES,
  ORDER_TOTAL,
  type MockDish,
} from "./demo-data";

/** The guest page as it looks on a phone, drawn for a 282px wide screen. Labels are the app's own. */
export function GuestHeader({ lang = "nl" }: { lang?: "nl" | "fr" | "en" }) {
  return (
    <div className="flex items-center gap-2.5 px-4 pb-2.5 pt-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#0a0a0a] text-[15px] font-bold text-white">
        D
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-bold leading-tight tracking-tight">
          {DEMO_RESTAURANT}
        </p>
        <p className="text-[12px] text-[#6b6b6b]">Tafel {DEMO_TABLE}</p>
      </div>
      <div className="flex rounded-full bg-[#f2f2f2] p-[3px]">
        {(["nl", "fr", "en"] as const).map((l) => (
          <span
            key={l}
            className={cn(
              "flex h-7 min-w-8 items-center justify-center rounded-full px-1.5 text-[10px] font-bold uppercase",
              l === lang ? "bg-white shadow-sm" : "text-[#6b6b6b]",
            )}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

function DishRow({ dish, pressed = false }: { dish: MockDish; pressed?: boolean }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold leading-snug">{dish.name}</p>
        <p className="mt-0.5 text-[12px] leading-snug text-[#6b6b6b]">{dish.description}</p>
        <p className="mt-1 text-[13px] font-semibold">{dish.price}</p>
        {dish.allergens.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {dish.allergens.map((a) => (
              <span
                key={a}
                className="rounded-full bg-[#f7f7f7] px-1.5 py-px text-[10px] text-[#6b6b6b]"
              >
                {a}
              </span>
            ))}
          </div>
        )}
      </div>
      <span
        className={cn(
          "mt-1 flex h-9 w-9 shrink-0 items-center justify-center self-center rounded-full text-[18px] leading-none transition-colors duration-300",
          pressed ? "bg-[#0a0a0a] text-white" : "bg-[#f2f2f2]",
        )}
      >
        +
      </span>
    </li>
  );
}

export function MenuScreen({
  cartCount = 0,
  pressed,
  dishes = MAINS,
}: {
  cartCount?: number;
  pressed?: number;
  dishes?: MockDish[];
}) {
  return (
    <div className="relative h-[560px]">
      <GuestHeader />
      <div className="px-4">
        <div className="flex h-9 items-center rounded-full bg-[#f2f2f2] px-3.5 text-[12px] text-[#8a8a8a]">
          Zoek op het menu…
        </div>
        <div className="mt-2 flex gap-1.5">
          <span className="rounded-full bg-[#f2f2f2] px-3 py-1.5 text-[11px] font-semibold">
            Allergenen
          </span>
          <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#6b6b6b]">
            Voorgerechten
          </span>
          <span className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#6b6b6b]">
            Desserts
          </span>
        </div>
        <p className="mt-3 text-[18px] font-bold tracking-tight">Hoofdgerechten</p>
        <ul className="divide-y divide-[#efefef]">
          {dishes.map((d, i) => (
            <DishRow key={d.name} dish={d} pressed={pressed === i} />
          ))}
        </ul>
      </div>
      {cartCount > 0 && (
        <div className="site-rise absolute inset-x-3 bottom-3 flex h-12 items-center justify-between rounded-full bg-[#0a0a0a] px-4 text-[13px] font-semibold text-white">
          <span className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[12px] text-[#0a0a0a]">
              {cartCount}
            </span>
            Bekijk mandje
          </span>
          <span>{cartCount === 1 ? "€ 21,50" : ORDER_TOTAL}</span>
        </div>
      )}
    </div>
  );
}

export function ConfirmScreen() {
  return (
    <div className="relative h-[560px]">
      <MenuScreen cartCount={2} />
      <div className="absolute inset-0 bg-black/40" />
      <div className="site-rise absolute inset-x-0 bottom-0 rounded-t-[26px] bg-white px-5 pb-5 pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#e5e5e5]" />
        <p className="text-[17px] font-bold tracking-tight">Bestelling bevestigen</p>
        <p className="mt-1 text-[12px] leading-snug text-[#6b6b6b]">
          Controleer je bestelling. Na verzenden gaat ze naar de keuken.
        </p>
        <ul className="mt-3 space-y-2.5">
          {ORDER_LINES.map((l) => (
            <li key={l.name} className="flex justify-between gap-3 text-[13px]">
              <span>
                <span className="font-semibold">{l.qty}×</span> {l.name}
                {l.options && <span className="block text-[11px] text-[#6b6b6b]">{l.options}</span>}
              </span>
              <span className="shrink-0 font-semibold">{l.price}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-[#efefef] pt-3 text-[14px] font-bold">
          <span>Totaal</span>
          <span>{ORDER_TOTAL}</span>
        </div>
        <div className="mt-4 flex h-12 items-center justify-center rounded-full bg-[#0a0a0a] text-[14px] font-semibold text-white">
          Bestelling plaatsen
        </div>
      </div>
    </div>
  );
}

export function StatusScreen({
  status = "In bereiding",
  toast = "Je bestelling is ontvangen!",
}: {
  status?: string;
  toast?: string | null;
}) {
  return (
    <div className="relative h-[560px]">
      <GuestHeader />
      <div className="space-y-3 px-4">
        <div className="rounded-[22px] bg-[#f7f7f7] p-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium">Ronde 1</span>
            <span className="rounded-full bg-[#ececec] px-2.5 py-1 text-[11px] font-semibold">
              {status}
            </span>
          </div>
          <div className="mt-2.5 flex h-10 items-center justify-center rounded-full bg-white text-[13px] font-semibold">
            Mijn overzicht
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <span className="flex h-11 items-center justify-center rounded-full bg-[#f2f2f2] text-[13px] font-semibold">
            Ober roepen
          </span>
          <span className="flex h-11 items-center justify-center rounded-full bg-[#f2f2f2] text-[13px] font-semibold">
            Rekening vragen
          </span>
        </div>
        <p className="pt-1 text-[18px] font-bold tracking-tight">Desserts</p>
        <ul className="divide-y divide-[#efefef]">
          <DishRow
            dish={{
              name: "Dame blanche",
              description: "Vanille-ijs met warme chocoladesaus",
              price: "€ 9,00",
              allergens: ["Melk", "Eieren"],
            }}
          />
          <DishRow
            dish={{
              name: "Chocolademousse",
              description: "Huisgemaakt",
              price: "€ 8,50",
              allergens: ["Melk", "Eieren"],
            }}
          />
        </ul>
      </div>
      {toast && (
        <div
          key={toast}
          className="site-rise absolute inset-x-3 top-1 flex items-center gap-2 rounded-2xl bg-white px-3.5 py-3 text-[13px] font-semibold shadow-[0_8px_24px_-8px_rgba(0,0,0,0.25)] ring-1 ring-black/5"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0a0a0a] text-[11px] text-white">
            ✓
          </span>
          {toast}
        </div>
      )}
    </div>
  );
}

const ALLERGEN_CHIPS = [
  "Gluten",
  "Schaaldieren",
  "Eieren",
  "Vis",
  "Pinda's",
  "Soja",
  "Melk",
  "Noten",
  "Selder",
  "Mosterd",
  "Sesam",
  "Sulfieten",
  "Lupine",
  "Weekdieren",
];

/** The allergen filter open, gluten and milk chosen: only dishes without them stay. */
export function FilterScreen({ lang = "nl" }: { lang?: "nl" | "fr" | "en" }) {
  const chosen = new Set(["Gluten", "Melk"]);
  return (
    <div className="relative h-[560px]">
      <GuestHeader lang={lang} />
      <div className="px-4">
        <div className="rounded-[22px] bg-[#f7f7f7] p-3">
          <p className="text-[13px] font-semibold">Allergenen</p>
          <div className="mt-2 flex flex-wrap gap-1">
            {ALLERGEN_CHIPS.map((a) => (
              <span
                key={a}
                className={cn(
                  "rounded-full px-2 py-1 text-[10.5px] font-semibold",
                  chosen.has(a) ? "bg-[#0a0a0a] text-white" : "bg-white text-[#3a3a3a]",
                )}
              >
                {a}
              </span>
            ))}
          </div>
          <p className="mt-2 text-[11px] leading-snug text-[#6b6b6b]">
            Gerechten met de gekozen allergenen worden verborgen.
          </p>
        </div>
        <p className="mt-3 text-[18px] font-bold tracking-tight">Hoofdgerechten</p>
        <ul className="divide-y divide-[#efefef]">
          <DishRow dish={MAINS[1]!} />
          <DishRow
            dish={{
              name: "Spareribs",
              description: "Gemarineerd, met looksaus",
              price: "€ 23,00",
              allergens: ["Soja", "Mosterd", "Selder", "Eieren"],
            }}
          />
        </ul>
        <p className="mt-2 text-[11px] italic text-[#6b6b6b]">
          Allergieën? Vraag het altijd aan het personeel.
        </p>
      </div>
    </div>
  );
}
