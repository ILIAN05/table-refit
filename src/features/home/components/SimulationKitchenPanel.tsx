import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, ChefHat } from "lucide-react";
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
    <>
      <div className="home-panel-heading">
        <div>
          <p>Keuken · Simulatie</p>
          <h3>Keukenscherm</h3>
        </div>
        <span>{stage === "draft" ? "1 actief" : "2 actief"}</span>
      </div>
      <div className="home-sim-tickets" aria-live="polite">
        {stage === "draft" ? (
          <div className="home-await">
            <ChefHat size={35} strokeWidth={1.4} aria-hidden />
            <strong>Wachten op tafel 04</strong>
            <p>Kies ‘Bestelling doorgeven’ om hier uw bestelling te zien.</p>
          </div>
        ) : (
          <div className="home-sim-ticket home-ticket-enter">
            <div className="flex items-center justify-between gap-2">
              <strong>Tafel 04 · Ronde 1</strong>
              <span>{statusLabel}</span>
            </div>
            <ul className="my-3 text-sm">
              {selectedItems.map((dish) => (
                <li key={dish.id}>
                  <b>{quantities[dish.id]}×</b> {dish.names.NL}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={onAdvance}
              className="home-btn-light flex h-11 w-full items-center justify-center gap-2 text-sm font-semibold"
            >
              {nextActionLabel}
              <ArrowRight size={16} aria-hidden />
            </button>
          </div>
        )}
        <div className="home-sim-ticket">
          <div className="flex items-center justify-between gap-2">
            <strong>Tafel 02 · Ronde 2</strong>
            <span>In bereiding · 5 min</span>
          </div>
          <p className="mt-1 text-[13px] text-[#c2c8bc]">1× Garnaalkroketten · 2× Huislimonade</p>
        </div>
      </div>
      {demo && (
        <Link
          to="/demo"
          className="inline-flex items-center gap-1 self-end text-xs font-medium hover:underline"
        >
          Volledige demo openen <ArrowUpRight size={14} aria-hidden />
        </Link>
      )}
    </>
  );
}
