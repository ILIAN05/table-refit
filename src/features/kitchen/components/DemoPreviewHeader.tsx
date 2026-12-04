import { Bell, BellOff, RotateCcw } from "lucide-react";
import type { StationFilter } from "../logic";
import { STATUS_LABELS } from "../texts";

export const PREVIEW_COLUMNS = ["new", "in_preparation", "ready"] as const;
export type PreviewStep = (typeof PREVIEW_COLUMNS)[number];

const STATIONS: { value: StationFilter; label: string }[] = [
  { value: "all", label: "Alles" },
  { value: "kitchen", label: "Keuken" },
  { value: "bar", label: "Bar" },
];

type Props = {
  restaurantName: string;
  tableNumber: number;
  station: StationFilter;
  onStation: (station: StationFilter) => void;
  muted: boolean;
  onSoundClick: () => void;
  hasOverrides: boolean;
  onResetOverrides: () => void;
  mobileStep: PreviewStep;
  onMobileStep: (step: PreviewStep) => void;
  counts: Record<PreviewStep, number>;
};

export function DemoPreviewHeader({
  restaurantName,
  tableNumber,
  station,
  onStation,
  muted,
  onSoundClick,
  hasOverrides,
  onResetOverrides,
  mobileStep,
  onMobileStep,
  counts,
}: Props) {
  return (
    <>
      <header className="flex flex-wrap items-center gap-2.5 border-b border-border bg-card px-4 py-3 sm:px-5">
        <div className="mr-auto min-w-0">
          <h2 className="text-xl font-bold leading-tight tracking-[-0.03em] text-card-foreground sm:text-2xl">
            Keuken
          </h2>
          <p className="truncate text-xs text-muted-foreground sm:text-sm">
            {restaurantName} · Tafel {tableNumber}
          </p>
        </div>

        <div className="flex rounded-full bg-secondary p-1" role="group" aria-label="Station">
          {STATIONS.map((s) => (
            <button
              key={s.value}
              type="button"
              aria-pressed={station === s.value}
              onClick={() => onStation(s.value)}
              className={`h-9 rounded-full px-3.5 text-sm font-semibold sm:h-10 sm:px-4 ${
                station === s.value
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onSoundClick}
          aria-pressed={!muted}
          className="flex h-10 items-center gap-2 rounded-full bg-secondary px-3.5 text-sm font-semibold text-secondary-foreground"
        >
          {muted ? (
            <BellOff className="h-4 w-4" aria-hidden />
          ) : (
            <Bell className="h-4 w-4" aria-hidden />
          )}
          <span>{muted ? "Geluid uit" : "Geluid aan"}</span>
        </button>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 text-xs text-muted-foreground sm:px-5 sm:text-sm">
        <span>
          Interactief voorbeeld voor tafel {tableNumber}: bestellingen op de gsm verschijnen hier
          meteen en je kan elke stap uitproberen.
        </span>
        {hasOverrides && (
          <button
            type="button"
            onClick={onResetOverrides}
            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-secondary px-3 text-xs font-semibold text-secondary-foreground"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            Statussen herstellen
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-1.5 border-b border-border bg-card p-2 md:hidden">
        {PREVIEW_COLUMNS.map((status, i) => {
          const active = mobileStep === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => onMobileStep(status)}
              className={`flex h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-bold ${
                active ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"
              }`}
            >
              <span>
                {i + 1}. {STATUS_LABELS[status]}
              </span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                  active ? "bg-primary-foreground/20 text-primary-foreground" : "bg-background"
                }`}
              >
                {counts[status]}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
