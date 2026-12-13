import { useState } from "react";
import { ArrowRight, Check, Minus, Plus, RotateCcw } from "lucide-react";
import {
  formatEuro,
  MAX_PREVIEW_QUANTITY,
  PREVIEW_DISHES,
  SIM_STAGE_LABELS,
  type OrderQuantities,
  type SimStage,
} from "../home-data";
import { DishIcon } from "./DishIcons";
import { Reveal } from "./Reveal";
import { SimulationKitchenPanel } from "./SimulationKitchenPanel";

const DEFAULT_QUANTITIES = { stew: 1, lemonade: 1 };

export function InteractiveSimulationSection({
  demo,
  initialQuantities = DEFAULT_QUANTITIES,
}: {
  demo: boolean;
  initialQuantities?: OrderQuantities | undefined;
}) {
  const [quantities, setQuantities] = useState(initialQuantities);
  const [stage, setStage] = useState<SimStage>("draft");

  const selectedItems = PREVIEW_DISHES.filter((d) => (quantities[d.id] ?? 0) > 0);
  const totalCount = selectedItems.reduce((sum, d) => sum + (quantities[d.id] ?? 0), 0);
  const totalAmount = selectedItems.reduce((sum, d) => sum + (quantities[d.id] ?? 0) * d.price, 0);

  const adjustQty = (id: string, delta: number) => {
    if (stage !== "draft") return;
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, Math.min(MAX_PREVIEW_QUANTITY, (prev[id] ?? 0) + delta)),
    }));
  };

  const resetSimulation = () => {
    setStage("draft");
    setQuantities(initialQuantities);
  };

  const advanceKitchen = () => {
    if (stage === "new") setStage("in_preparation");
    else if (stage === "in_preparation") setStage("ready");
    else resetSimulation();
  };

  const currentLabels = SIM_STAGE_LABELS[stage];

  return (
    <section
      id="simulatie"
      tabIndex={-1}
      className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24"
    >
      <Reveal>
        <div className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--home-muted)]">
              03 / Interactieve simulatie
            </p>
            <h2 className="mt-3 text-[clamp(34px,4.3vw,58px)] font-bold leading-[1.05] tracking-[-0.04em] text-[var(--home-ink)]">
              Zie tafel en keuken
              <br />
              meteen samenwerken.
            </h2>
          </div>
          <p className="max-w-[340px] text-[14px] leading-[1.65] text-[var(--home-muted)]">
            Stel hieronder een voorbeeldbestelling samen en volg hoe ze live op het keukenscherm
            verschijnt. Volledig lokaal — er wordt niets echt verstuurd.
          </p>
        </div>
      </Reveal>

      <div className="rounded-[18px] border border-[var(--home-line)] bg-[var(--home-sage-50)] p-4 sm:p-6 lg:p-8">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-6">
          <div className="flex flex-col justify-between rounded-[16px] border border-[var(--home-line)] bg-[var(--home-white)] p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between gap-2 border-b border-[var(--home-line)] pb-4">
                <div>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--home-muted)]">
                    Gast · Smartphone
                  </p>
                  <p className="mt-0.5 text-[18px] font-bold tracking-[-0.03em] text-[var(--home-ink)]">
                    Bistro Voorbeeld · Tafel 04
                  </p>
                </div>
                <span className="rounded-full bg-[var(--home-sage-100)] px-3 py-1 text-[11px] font-semibold text-[var(--home-sage-750)]">
                  Lokale simulatie
                </span>
              </div>

              <ul className="mt-2 divide-y divide-[#eef0ea]">
                {PREVIEW_DISHES.map((dish) => {
                  const qty = quantities[dish.id] ?? 0;
                  return (
                    <li key={dish.id} className="flex items-center gap-3 py-3.5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-[var(--home-sage-50)]">
                        <DishIcon kind={dish.icon} className="h-8 w-8" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[14px] font-semibold text-[var(--home-ink)]">
                          {dish.names.NL}
                        </p>
                        <p className="text-[12px] tabular-nums text-[var(--home-muted)]">
                          {formatEuro(dish.price)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={stage !== "draft" || qty === 0}
                          onClick={() => adjustQty(dish.id, -1)}
                          aria-label={`Eén ${dish.names.NL} minder`}
                          className="grid h-8 w-8 place-items-center rounded-[8px] border border-[var(--home-line)] text-[var(--home-ink)] transition-colors hover:bg-[var(--home-sage-50)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                        <span className="w-5 text-center text-[13px] font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={stage !== "draft" || qty >= MAX_PREVIEW_QUANTITY}
                          onClick={() => adjustQty(dish.id, 1)}
                          aria-label={`Eén ${dish.names.NL} meer`}
                          className="grid h-8 w-8 place-items-center rounded-[8px] border border-[var(--home-line)] text-[var(--home-ink)] transition-colors hover:bg-[var(--home-sage-50)] disabled:cursor-not-allowed disabled:opacity-35"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-4 border-t border-[var(--home-line)] pt-4">
              <div className="flex items-baseline justify-between gap-2 text-[13px]">
                <span className="text-[var(--home-muted)]">
                  Overzicht van je bestelling – dit is geen kasticket
                </span>
                <span className="shrink-0 font-bold tabular-nums text-[var(--home-ink)]">
                  {formatEuro(totalAmount)}
                </span>
              </div>

              {stage === "draft" ? (
                <button
                  type="button"
                  disabled={totalCount === 0}
                  onClick={() => totalCount > 0 && setStage("new")}
                  className="home-btn-primary mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <span>Bestelling doorgeven ({totalCount})</span>
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </button>
              ) : (
                <div
                  aria-live="polite"
                  className="mt-4 flex items-center justify-between gap-3 rounded-[10px] border border-[#dce3d7] bg-[var(--home-sage-100)] px-3.5 py-2.5"
                >
                  <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--home-ink)]">
                    <Check className="h-4 w-4 shrink-0 text-[var(--home-sage-750)]" aria-hidden />
                    {currentLabels.guest}
                  </span>
                  <button
                    type="button"
                    onClick={resetSimulation}
                    className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[var(--home-sage-750)] hover:text-[var(--home-ink)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Reset
                  </button>
                </div>
              )}
            </div>
          </div>

          <SimulationKitchenPanel
            stage={stage}
            statusLabel={currentLabels.kitchen}
            nextActionLabel={currentLabels.nextAction}
            selectedItems={selectedItems}
            quantities={quantities}
            demo={demo}
            onAdvance={advanceKitchen}
          />
        </div>
      </div>
    </section>
  );
}
