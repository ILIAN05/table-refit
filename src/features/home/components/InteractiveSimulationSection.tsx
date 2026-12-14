import { useRef, useState } from "react";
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

import { SimulationKitchenPanel } from "./SimulationKitchenPanel";

const DEFAULT_QUANTITIES = { stew: 1, lemonade: 1 };

export function InteractiveSimulationSection({
  demo,
  onReset,
  initialQuantities = DEFAULT_QUANTITIES,
}: {
  demo: boolean;
  onReset: () => void;
  initialQuantities?: OrderQuantities | undefined;
}) {
  const section = useRef<HTMLElement>(null);
  const kitchen = useRef<HTMLDivElement>(null);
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
    setQuantities(DEFAULT_QUANTITIES);
    onReset();
    section.current?.scrollIntoView?.({ block: "start" });
  };

  const sendOrder = () => {
    if (!totalCount) return;
    setStage("new");
    if (window.matchMedia("(max-width: 899px)").matches) {
      kitchen.current?.scrollIntoView?.({ block: "start" });
    }
  };

  const advanceKitchen = () => {
    if (stage === "new") setStage("in_preparation");
    else if (stage === "in_preparation") setStage("ready");
    else resetSimulation();
  };

  const currentLabels = SIM_STAGE_LABELS[stage];

  return (
    <section id="simulatie" tabIndex={-1} className="home-sim" ref={section}>
      <div className="home-sim-heading">
        <div>
          <p className="home-kicker">03 / Interactieve simulatie</p>
          <h2>Probeer het zelf.</h2>
        </div>
        <button type="button" className="home-reset" onClick={resetSimulation}>
          <RotateCcw size={15} aria-hidden /> Reset
        </button>
      </div>
      <p className="home-guidance" aria-live="polite">
        {stage === "draft"
          ? "Kies de aantallen en geef de bestelling door. Er wordt niets echt verstuurd."
          : stage === "new"
            ? "De bestelling staat in de keuken. Start nu de bereiding."
            : stage === "in_preparation"
              ? "De gast ziet dat de keuken bezig is. Markeer de bestelling als klaar."
              : "De bediening kan tafel 04 serveren. Kies Reset voor de volgende gast."}
      </p>
      <div className="home-sim-panels">
        <div className="home-guest-panel">
          <div>
            <div className="home-panel-heading">
              <div>
                <p>Gast · Smartphone</p>
                <h3>Tafel 04</h3>
              </div>
              <span>Lokale simulatie</span>
            </div>
            <ul className="mt-2 divide-y divide-[#eef0ea]">
              {PREVIEW_DISHES.map((dish) => {
                const qty = quantities[dish.id] ?? 0;
                return (
                  <li key={dish.id} className="flex items-center gap-2 py-2.5">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-[var(--home-sage-50)]">
                      <DishIcon kind={dish.icon} className="h-10 w-10" />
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

          <div className="mt-2 border-t border-[var(--home-line)] pt-3">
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
                onClick={sendOrder}
                className="home-btn-primary mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-[10px] px-4 text-[13.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Bestelling doorgeven ({totalCount})</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            ) : (
              <div
                aria-live="polite"
                className="mt-3 flex min-h-11 items-center justify-between gap-3 rounded-[10px] border border-[#dce3d7] bg-[var(--home-sage-100)] px-3.5 py-2.5"
              >
                <span className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[var(--home-ink)]">
                  <Check className="h-4 w-4 shrink-0 text-[var(--home-sage-750)]" aria-hidden />
                  {currentLabels.guest}
                </span>
              </div>
            )}
          </div>
        </div>

        <div ref={kitchen} className="home-sim-kitchen">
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
