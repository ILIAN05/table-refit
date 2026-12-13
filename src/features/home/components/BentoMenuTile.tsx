import { useState } from "react";
import { ArrowRight, Plus } from "lucide-react";
import { formatEuro, PREVIEW_DISHES } from "../home-data";
import { DishIcon } from "./DishIcons";

type AllergenFilter = "gluten" | "crustaceans";

export function BentoMenuTile() {
  const [excluded, setExcluded] = useState<readonly AllergenFilter[]>([]);

  const toggleAllergen = (code: AllergenFilter) => {
    setExcluded((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code],
    );
  };

  return (
    <article className="home-menu-card relative flex min-h-[470px] flex-col overflow-hidden rounded-[14px] border border-[#dce2d6] bg-[var(--home-sage-100)] p-6 sm:min-h-[520px] sm:p-7 lg:row-span-2">
      <div className="relative z-10">
        <h3 className="text-[25px] font-bold leading-[1.12] tracking-[-0.035em] text-[var(--home-ink)] sm:text-[28px]">
          Een menu dat
          <br />
          met u meebeweegt.
        </h3>
        <p className="mt-2.5 max-w-[270px] text-[13.5px] leading-[1.55] text-[var(--home-muted)]">
          Pas gerechten, prijzen, beschikbaarheid en de 14 EU-allergenen meteen aan — in het
          Nederlands, Frans en Engels.
        </p>

        <div
          className="mt-4 flex flex-wrap gap-1.5"
          role="group"
          aria-label="Voorbeeld allergenenfilter"
        >
          {(
            [
              ["gluten", "Zonder gluten"],
              ["crustaceans", "Zonder schaaldieren"],
            ] as const
          ).map(([code, label]) => {
            const active = excluded.includes(code);
            return (
              <button
                key={code}
                type="button"
                aria-pressed={active}
                onClick={() => toggleAllergen(code)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-[var(--home-ink)] text-white"
                    : "border border-[#d2dacb] bg-white/85 text-[var(--home-ink)] hover:bg-white"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tilted crisp white software mockup peeking out of the sage-100 surface */}
      <div className="home-menu-tilt relative mt-7 w-[92%] self-center rounded-[16px] border border-[#dce1d7] bg-[var(--home-white)] p-4 shadow-[0_22px_36px_-14px_rgba(22,25,21,0.16)] sm:mt-8 sm:w-[82%] sm:p-5 lg:mt-auto">
        <p className="text-[9.5px] font-semibold tracking-[0.08em] text-[var(--home-muted)]">
          TAFEL 04 · DIGITAAL MENU
        </p>
        <p className="mt-1 text-[20px] font-bold tracking-[-0.04em] text-[var(--home-ink)]">
          Onze favorieten
        </p>

        <ul className="mt-3 divide-y divide-[#eef0ea]">
          {PREVIEW_DISHES.map((dish) => {
            const hiddenByFilter = dish.allergens.some((a) =>
              excluded.includes(a as AllergenFilter),
            );
            return (
              <li
                key={dish.id}
                className={`flex items-center gap-3 py-2.5 transition-opacity ${
                  hiddenByFilter ? "opacity-30" : "opacity-100"
                }`}
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[9px] bg-[var(--home-sage-50)]">
                  <DishIcon kind={dish.icon} className="h-8 w-8" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-[var(--home-ink)]">
                    {dish.names.NL}
                  </p>
                  <p className="truncate text-[10.5px] text-[var(--home-muted)]">
                    {hiddenByFilter
                      ? "Verborgen door allergenenfilter"
                      : `${formatEuro(dish.price)} · ${dish.subtitles.NL}`}
                  </p>
                </div>
                <span
                  aria-hidden
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-[6px] bg-[var(--home-sage-50)] text-[var(--home-ink)]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </li>
            );
          })}
        </ul>

        <a
          href="#simulatie"
          className="mt-3.5 flex w-full items-center justify-between rounded-[9px] bg-[var(--home-ink)] px-3.5 py-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#2d312d]"
        >
          <span>Besteloverzicht bekijken</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </article>
  );
}
