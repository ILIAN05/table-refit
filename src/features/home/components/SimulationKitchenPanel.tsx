import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { PreviewDish, SimStage } from "../home-data";

type SimulationKitchenPanelProps = {
  stage: SimStage;
  statusLabel: string;
  nextActionLabel: string;
  selectedItems: readonly PreviewDish[];
  quantities: Readonly<Record<string, number>>;
  demo: boolean;
  onAdvance: () => void;
};

export function SimulationKitchenPanel({
  stage,
  statusLabel,
  nextActionLabel,
  selectedItems,
  quantities,
  demo,
  onAdvance,
}: SimulationKitchenPanelProps) {
  return (
    <div className="flex flex-col justify-between rounded-[16px] border border-[var(--home-charcoal)] bg-[var(--home-charcoal)] p-5 text-white sm:p-6">
      <div>
        <div className="flex items-center justify-between gap-2 border-b border-[var(--home-charcoal-line)] pb-4">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#9a9f97]">
              Keukenscherm · Gesimuleerd
            </p>
            <p className="mt-0.5 text-[18px] font-bold tracking-[-0.03em] text-white">
              Live bonnenoverzicht
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3a4237] bg-[#222721] px-3 py-1 text-[11px] font-medium text-[#c2d1b6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--home-sage-500)]" aria-hidden />
            {stage === "draft" ? "1 actief" : "2 actief"}
          </span>
        </div>

        <div className="mt-4 space-y-3" aria-live="polite">
          {stage === "draft" ? (
            <div className="rounded-[12px] border border-dashed border-[#383e37] bg-[var(--home-charcoal-surface)] p-4 text-[13px] text-[#a5aaa2]">
              Klik links op <strong className="text-white">Bestelling doorgeven</strong> om te zien
              hoe de bon van Tafel 04 meteen hier verschijnt.
            </div>
          ) : (
            <div className="home-ticket-enter rounded-[12px] border border-[#465142] bg-[#222721] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[16px] font-bold text-white">Tafel 04 · Ronde 1</p>
                  <p className="text-[11.5px] text-[#a7ada4]">Zojuist binnengekomen</p>
                </div>
                <span className="rounded-full bg-[#313b2e] px-3 py-1 text-[11px] font-semibold text-[#c9d8bc]">
                  {statusLabel}
                </span>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-[#323a30] pt-3 text-[13px]">
                {selectedItems.map((dish) => (
                  <li key={dish.id} className="flex items-center justify-between gap-2">
                    <span>
                      <strong className="tabular-nums text-[#c9d8bc]">
                        {quantities[dish.id] ?? 0}×
                      </strong>{" "}
                      {dish.names.NL}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={onAdvance}
                className="home-btn-light mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-[9px] px-4 text-[13px] font-semibold"
              >
                <span>{nextActionLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </button>
            </div>
          )}

          <div className="rounded-[12px] border border-[var(--home-charcoal-line)] bg-[var(--home-charcoal-surface)] p-4 opacity-80">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-semibold text-white">Tafel 02 · Ronde 2</p>
              <span className="text-[11px] font-medium text-[#a5aaa2]">In bereiding · 5 min</span>
            </div>
            <p className="mt-1.5 text-[12.5px] text-[#9da29a]">
              1× Garnaalkroketten · 2× Huisgemaakte limonade
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--home-charcoal-line)] pt-4 text-[12px] text-[#a5aaa2]">
        <span>Geïsoleerde demonstratie · geen echte database-acties</span>
        {demo && (
          <Link
            to="/demo"
            className="inline-flex items-center gap-1 font-semibold text-white underline-offset-4 hover:underline"
          >
            Volledige live demo openen
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
