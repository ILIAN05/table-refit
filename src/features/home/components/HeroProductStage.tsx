import { useState } from "react";
import { Check, Plus } from "lucide-react";
import {
  formatEuro,
  HERO_PHONE_COPY,
  MAX_PREVIEW_QUANTITY,
  PREVIEW_DISHES,
  type HomePreviewLang,
  type OrderQuantities,
} from "../home-data";
import { DishIcon } from "./DishIcons";
import { TableHolderIllustration } from "./TableHolderIllustration";

const LANGS: readonly HomePreviewLang[] = ["NL", "FR", "EN"];

export function HeroProductStage({
  onViewOrder,
}: {
  onViewOrder: (quantities: OrderQuantities) => void;
}) {
  const [lang, setLang] = useState<HomePreviewLang>("NL");
  const [counts, setCounts] = useState<OrderQuantities>({ stew: 1 });
  const [lastAdded, setLastAdded] = useState<string | null>(null);

  const copy = HERO_PHONE_COPY[lang];
  const totalItems = Object.values(counts).reduce((sum, qty) => sum + qty, 0);
  const totalAmount = PREVIEW_DISHES.reduce(
    (sum, dish) => sum + (counts[dish.id] ?? 0) * dish.price,
    0,
  );

  const addDish = (dishId: string, dishLabel: string) => {
    setCounts((prev) => ({
      ...prev,
      [dishId]: Math.min((prev[dishId] ?? 0) + 1, MAX_PREVIEW_QUANTITY),
    }));
    setLastAdded(dishLabel);
  };

  return (
    <div className="home-stage-surface @container relative isolate overflow-hidden rounded-[18px] px-4 pb-11 pt-14 sm:px-6">
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.13em] text-[var(--home-muted)] sm:inset-x-6 sm:top-5">
        <span>HET TABLEREFIT-SYSTEEM</span>
        <span className="inline-flex items-center gap-1.5 tracking-normal text-[11px] font-medium">
          <span className="h-2 w-2 rounded-full bg-[var(--home-sage-500)]" aria-hidden />
          Interactieve preview
        </span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-4 @min-[520px]:block @min-[520px]:h-[420px]">
        <div className="home-phone-tilt relative z-20 w-[232px] rounded-[31px] bg-[#161816] p-[7px] shadow-[0_28px_46px_-14px_rgba(22,25,21,0.28),0_6px_14px_rgba(22,25,21,0.16)] @min-[520px]:absolute @min-[520px]:left-[5%] @min-[520px]:top-2 @min-[520px]:w-[228px]">
          <div className="relative flex h-[390px] flex-col overflow-hidden rounded-[24px] bg-[var(--home-white)] px-3 pb-3 pt-3">
            <div
              className="absolute left-1/2 top-2 h-[15px] w-[58px] -translate-x-1/2 rounded-full bg-[#121412]"
              aria-hidden
            />
            <div className="flex items-center justify-between px-1 pb-3 pt-0.5 text-[9px] font-bold text-[var(--home-ink)]">
              <span>19:42</span>
              <span aria-hidden className="tracking-tight text-[8px]">
                ● ▰
              </span>
            </div>

            <div className="flex items-center justify-between gap-1.5">
              <p className="truncate text-[9px] font-semibold tracking-[0.04em] text-[var(--home-muted)]">
                {copy.header}
              </p>
              <div
                className="flex shrink-0 rounded-full bg-[var(--home-sage-50)] p-[2px]"
                role="group"
                aria-label="Voorbeeldtaal menukaart"
              >
                {LANGS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={lang === code}
                    className={`rounded-full px-1.5 py-[2px] text-[8.5px] font-semibold transition-colors ${
                      lang === code
                        ? "bg-[var(--home-ink)] text-white"
                        : "text-[var(--home-muted)] hover:text-[var(--home-ink)]"
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-1.5 text-[19px] font-bold leading-[1.08] tracking-[-0.04em] text-[var(--home-ink)]">
              {copy.greeting}
            </p>

            <div className="mt-2.5 flex gap-1 text-[9px]">
              {copy.tabs.map((tab, i) => (
                <span
                  key={tab}
                  className={`rounded-full px-2.5 py-1 font-medium ${
                    i === 0
                      ? "bg-[var(--home-ink)] text-white"
                      : "bg-[var(--home-sage-50)] text-[var(--home-muted)]"
                  }`}
                >
                  {tab}
                </span>
              ))}
            </div>

            <ul className="mt-2 divide-y divide-[#eef0ea]">
              {PREVIEW_DISHES.map((dish) => {
                const qty = counts[dish.id] ?? 0;
                const name = dish.names[lang];
                return (
                  <li key={dish.id} className="flex items-center gap-2 py-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[7px] bg-[var(--home-sage-50)]">
                      <DishIcon kind={dish.icon} className="h-7 w-7" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[10.5px] font-semibold text-[var(--home-ink)]">
                        {name}
                      </p>
                      <p className="text-[9px] tabular-nums text-[var(--home-muted)]">
                        {formatEuro(dish.price)}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={qty >= MAX_PREVIEW_QUANTITY}
                      onClick={() => addDish(dish.id, name)}
                      aria-label={`${name} toevoegen aan voorbeeld`}
                      className={`grid h-6 w-6 shrink-0 place-items-center rounded-[6px] text-[10px] font-bold transition-colors disabled:cursor-not-allowed ${
                        qty > 0
                          ? "bg-[var(--home-ink)] text-white"
                          : "bg-[var(--home-sage-50)] text-[var(--home-ink)] hover:bg-[var(--home-sage-200)]"
                      }`}
                    >
                      {qty > 0 ? qty : <Plus className="h-3 w-3" aria-hidden />}
                    </button>
                  </li>
                );
              })}
            </ul>

            <a
              href="#simulatie"
              onClick={() => onViewOrder(counts)}
              className="mt-auto flex w-full items-center justify-between rounded-[9px] bg-[var(--home-ink)] px-3 py-2.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#2d312d]"
            >
              <span>
                {copy.cta} · {totalItems}
              </span>
              <span className="tabular-nums">{formatEuro(totalAmount)} →</span>
            </a>
          </div>
        </div>

        {/* Dock below the phone until the stage has room for both side by side. */}
        <div
          aria-live="polite"
          className="z-30 flex w-full max-w-[264px] items-center gap-2.5 rounded-[12px] border border-[var(--home-line)] bg-[var(--home-white)] px-3.5 py-3 shadow-[0_14px_28px_-8px_rgba(22,25,21,0.12)] @min-[520px]:absolute @min-[520px]:right-4 @min-[520px]:top-10 @min-[520px]:w-[232px]"
        >
          <span
            aria-hidden
            className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[var(--home-sage-200)] text-[var(--home-sage-750)]"
          >
            <Check className="h-4 w-4 stroke-[2.25]" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[12px] font-semibold text-[var(--home-ink)]">
              {lastAdded ? lastAdded : "Nieuwe bestelling"}
            </p>
            <p className="truncate text-[10.5px] text-[var(--home-muted)]">
              {lastAdded ? "Tafel 04 · Toegevoegd" : "Tafel 04 · Naar de keuken"}
            </p>
          </div>
        </div>

        {/* Physical wooden salt & pepper QR holder */}
        <div className="pointer-events-none relative z-10 w-[86%] max-w-[300px] drop-shadow-[0_18px_14px_rgba(40,38,30,0.16)] @min-[520px]:absolute @min-[520px]:-right-3 @min-[520px]:bottom-3 @min-[520px]:w-[66%] @min-[520px]:max-w-none">
          <TableHolderIllustration />
        </div>
      </div>

      <span className="absolute bottom-3.5 left-4 z-10 text-[10px] font-medium tracking-[0.06em] text-[var(--home-muted)] sm:left-6">
        01 / VAN TAFEL TOT KEUKEN
      </span>
    </div>
  );
}
