import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  QR_PRESETS,
  resolveCardDimensions,
  type QrDesignOptions,
  type QrErrorLevel,
  type QrPreset,
  type QrStyle,
} from "../qr";
import { QrToggleList } from "./QrToggleList";

type Props = {
  options: QrDesignOptions;
  hasBrandColor: boolean;
  onChange: (patch: Partial<QrDesignOptions>) => void;
};

const STYLES: { id: QrStyle; label: string; hint: string }[] = [
  { id: "compact", label: "Houder compact", hint: "Max. QR-oppervlak" },
  { id: "minimal", label: "Strak wit", hint: "Tafelkaart met badge" },
  { id: "dark", label: "Donker", hint: "Zwart + wit QR-blok" },
  { id: "engrave", label: "Lasergraveren", hint: "Pure vector, geen tekst" },
];

const ERROR_LEVELS: { id: QrErrorLevel; label: string }[] = [
  { id: "L", label: "L (7%)" },
  { id: "M", label: "M (15%)" },
  { id: "Q", label: "Q (25%)" },
  { id: "H", label: "H (30%)" },
];

export function QrControls({ options, hasBrandColor, onChange }: Props) {
  const { w, h } = resolveCardDimensions(options);
  const isMicro = Math.min(w, h) <= 32;

  const selectPreset = (preset: QrPreset) => {
    if (preset === "holder_mini" && options.style !== "engrave") {
      onChange({ preset, style: "compact" });
      return;
    }
    onChange({ preset });
  };

  return (
    <div className="space-y-5 rounded-3xl border border-border bg-card p-4 sm:p-5">
      <div className="space-y-2">
        <p className="font-semibold">Formaat</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {(Object.keys(QR_PRESETS) as Exclude<QrPreset, "custom">[]).map((key) => {
            const p = QR_PRESETS[key];
            const active = options.preset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => selectPreset(key)}
                className={`rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-secondary"
                }`}
              >
                <div className="text-sm font-semibold leading-tight">{p.label}</div>
                <div className={`text-xs ${active ? "opacity-80" : "text-muted-foreground"}`}>{p.hint}</div>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => selectPreset("custom")}
            className={`rounded-2xl border px-3 py-2.5 text-left transition-colors ${
              options.preset === "custom"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-secondary"
            }`}
          >
            <div className="text-sm font-semibold leading-tight">Eigen maat</div>
            <div className={`text-xs ${options.preset === "custom" ? "opacity-80" : "text-muted-foreground"}`}>
              Vrij in mm
            </div>
          </button>
        </div>

        {options.preset === "custom" && (
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <Label htmlFor="qr-w">Breedte (mm)</Label>
              <Input
                id="qr-w"
                type="number"
                inputMode="numeric"
                min={18}
                max={190}
                className="h-11"
                value={options.customW}
                onChange={(e) => onChange({ customW: Number(e.target.value) || 18 })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="qr-h">Hoogte (mm)</Label>
              <Input
                id="qr-h"
                type="number"
                inputMode="numeric"
                min={18}
                max={260}
                className="h-11"
                value={options.customH}
                onChange={(e) => onChange({ customH: Number(e.target.value) || 18 })}
              />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="font-semibold">Stijl</p>
        <div className="grid grid-cols-2 gap-2">
          {STYLES.map((s) => {
            const active = options.style === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onChange({ style: s.id })}
                className={`rounded-2xl border px-3 py-2.5 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-secondary"
                }`}
              >
                <div className="text-sm font-semibold leading-tight">{s.label}</div>
                <div className={`text-xs ${active ? "opacity-80" : "text-muted-foreground"}`}>{s.hint}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-semibold">Foutcorrectie</p>
          <span className="text-xs text-muted-foreground">L/M = grotere blokjes voor klein formaat</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {ERROR_LEVELS.map((lvl) => (
            <Button
              key={lvl.id}
              type="button"
              variant={options.errorLevel === lvl.id ? "default" : "secondary"}
              className="h-10 text-xs"
              onClick={() => onChange({ errorLevel: lvl.id })}
            >
              {lvl.label}
            </Button>
          ))}
        </div>
      </div>

      <QrToggleList options={options} isMicro={isMicro} hasBrandColor={hasBrandColor} onChange={onChange} />
    </div>
  );
}
