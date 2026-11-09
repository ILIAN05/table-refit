import { Switch } from "@/components/ui/switch";
import type { StationFilter } from "../logic";
import { toggleFullscreen } from "../useDeviceFeatures";

type Props = {
  name: string;
  orderingEnabled: boolean;
  onToggleOrdering: (enabled: boolean) => void;
  station: StationFilter;
  onStation: (s: StationFilter) => void;
  muted: boolean;
  onToggleMute: () => void;
  onOpenMenu: () => void;
};

const STATIONS: { value: StationFilter; label: string }[] = [
  { value: "all", label: "Alles" },
  { value: "kitchen", label: "Keuken" },
  { value: "bar", label: "Bar" },
];

export function KitchenTopBar({ name, orderingEnabled, onToggleOrdering, station, onStation, muted, onToggleMute, onOpenMenu }: Props) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-3">
      <h1 className="mr-auto text-xl font-bold text-card-foreground">{name} · Keuken</h1>

      <div className="flex rounded-xl bg-muted p-1" role="group" aria-label="Station">
        {STATIONS.map((s) => (
          <button key={s.value} type="button" aria-pressed={station === s.value} onClick={() => onStation(s.value)}
            className={`h-11 rounded-lg px-4 font-semibold ${station === s.value ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
            {s.label}
          </button>
        ))}
      </div>

      <label className={`flex h-12 items-center gap-3 rounded-xl px-4 font-semibold ${orderingEnabled ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}`}>
        Bestellen pauzeren
        <Switch checked={!orderingEnabled} onCheckedChange={(paused) => onToggleOrdering(!paused)} aria-label="Bestellen pauzeren" />
      </label>

      <button type="button" onClick={onToggleMute} className="h-12 rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground">
        {muted ? "🔇 Geluid uit" : "🔔 Geluid aan"}
      </button>
      <button type="button" onClick={onOpenMenu} className="h-12 rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground">
        Uitverkocht
      </button>
      <button type="button" onClick={toggleFullscreen} className="h-12 rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground" aria-label="Volledig scherm">
        ⛶ Volledig scherm
      </button>
    </header>
  );
}
