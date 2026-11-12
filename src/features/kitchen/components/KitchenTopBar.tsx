import { Bell, BellOff, Maximize } from "lucide-react";
import { Switch } from "@/components/ui/switch";

const BTN = "flex h-12 items-center gap-2 rounded-full bg-secondary px-4 font-semibold text-secondary-foreground";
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
    <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
      <div className="mr-auto">
        <h1 className="text-[26px] font-bold leading-tight tracking-[-0.03em] text-card-foreground">Keuken</h1>
        <p className="text-sm text-muted-foreground">{name}</p>
      </div>

      <div className="flex rounded-full bg-secondary p-1" role="group" aria-label="Station">
        {STATIONS.map((s) => (
          <button key={s.value} type="button" aria-pressed={station === s.value} onClick={() => onStation(s.value)}
            className={`h-10 rounded-full px-4 font-semibold ${station === s.value ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
            {s.label}
          </button>
        ))}
      </div>

      <label className={`flex h-12 items-center gap-3 rounded-full px-4 font-semibold ${orderingEnabled ? "bg-secondary text-secondary-foreground" : "bg-destructive text-destructive-foreground"}`}>
        Bestellen pauzeren
        <Switch checked={!orderingEnabled} onCheckedChange={(paused) => onToggleOrdering(!paused)} aria-label="Bestellen pauzeren" />
      </label>

      <button type="button" onClick={onToggleMute} aria-pressed={!muted} className={BTN}>
        {muted ? <BellOff className="h-[18px] w-[18px]" aria-hidden /> : <Bell className="h-[18px] w-[18px]" aria-hidden />}
        {muted ? "Geluid uit" : "Geluid aan"}
      </button>
      <button type="button" onClick={onOpenMenu} className={BTN}>
        Uitverkocht
      </button>
      <button type="button" onClick={toggleFullscreen} className={BTN} aria-label="Volledig scherm">
        <Maximize className="h-[18px] w-[18px]" aria-hidden />
      </button>
    </header>
  );
}
