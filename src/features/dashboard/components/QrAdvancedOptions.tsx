import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { QrDesignOptions, QrErrorLevel, QrStyle, ScanabilityReport } from "../qr";

type Props = {
  options: QrDesignOptions;
  hasBrandColor: boolean;
  scanability: ScanabilityReport | null;
  onChange: (patch: Partial<QrDesignOptions>) => void;
};

const STYLES: { id: QrStyle; label: string }[] = [
  { id: "compact", label: "Houder compact" },
  { id: "minimal", label: "Kaart met badge" },
  { id: "dark", label: "Donker" },
  { id: "engrave", label: "Lasergraveren (vector)" },
];

const ERROR_LEVELS: { id: QrErrorLevel; label: string }[] = [
  { id: "L", label: "L (7%)" },
  { id: "M", label: "M (15%)" },
  { id: "Q", label: "Q (25%)" },
  { id: "H", label: "H (30%)" },
];

export function QrAdvancedOptions({ options, hasBrandColor, scanability, onChange }: Props) {
  const isEngrave = options.style === "engrave";

  return (
    <div className="space-y-4 border-t border-border pt-4">
      <div className="space-y-2">
        <p className="text-sm font-semibold">Extra formaten</p>
        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant={options.preset === "large" ? "default" : "secondary"}
            className="h-10 text-xs"
            onClick={() => onChange({ preset: "large", style: isEngrave ? "engrave" : "minimal" })}
          >
            Grote standaard (18 × 13 cm)
          </Button>
          <Button
            type="button"
            variant={options.preset === "custom" ? "default" : "secondary"}
            className="h-10 text-xs"
            onClick={() => onChange({ preset: "custom" })}
          >
            Eigen maat (mm)
          </Button>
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
                className="h-10"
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
                className="h-10"
                value={options.customH}
                onChange={(e) => onChange({ customH: Number(e.target.value) || 18 })}
              />
            </div>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-semibold">Lay-out &amp; lasergraveren</p>
        <div className="grid grid-cols-2 gap-2">
          {STYLES.map((s) => (
            <Button
              key={s.id}
              type="button"
              variant={options.style === s.id ? "default" : "secondary"}
              className="h-10 text-xs"
              onClick={() => onChange({ style: s.id })}
            >
              {s.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-sm font-semibold">QR-herstel (voor kleine gravure)</p>
          <span className="text-xs text-muted-foreground">L/M = grotere blokjes</span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {ERROR_LEVELS.map((lvl) => (
            <Button
              key={lvl.id}
              type="button"
              variant={options.errorLevel === lvl.id ? "default" : "secondary"}
              className="h-9 text-xs"
              onClick={() => onChange({ errorLevel: lvl.id })}
            >
              {lvl.label}
            </Button>
          ))}
        </div>
        {scanability && (
          <p className="text-xs text-muted-foreground">
            Technisch detail: {scanability.moduleMm.toFixed(2).replace(".", ",")} mm per blokje · QR{" "}
            {scanability.qrMm.toFixed(1).replace(".", ",")} mm
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm">
          <span>Tafelnummer tonen</span>
          <Switch checked={options.showTableNumber} onCheckedChange={(v) => onChange({ showTableNumber: v })} />
        </label>
        {!isEngrave && (
          <>
            <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm">
              <span>Restaurantnaam tonen</span>
              <Switch
                checked={options.showRestaurantName}
                onCheckedChange={(v) => onChange({ showRestaurantName: v })}
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm">
              <span>Afgeronde QR-blokjes</span>
              <Switch checked={options.rounded} onCheckedChange={(v) => onChange({ rounded: v })} />
            </label>
            {hasBrandColor && (
              <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm">
                <span>Huiskleur als accent</span>
                <Switch
                  checked={options.useBrandColor}
                  onCheckedChange={(v) => onChange({ useBrandColor: v })}
                />
              </label>
            )}
          </>
        )}
        <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2 text-sm">
          <span>Knip- en snijtekens op A4-PDF</span>
          <Switch checked={options.showCutMarks} onCheckedChange={(v) => onChange({ showCutMarks: v })} />
        </label>
      </div>
    </div>
  );
}
