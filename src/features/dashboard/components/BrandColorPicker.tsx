import { Button } from "@/components/ui/button";
import { isTooDarkForBackground, isValidBrandColor, readableTextColor } from "@/lib/brand-color";

const DEFAULT_SWATCH = "#8c2a35"; // close to the standard bordeaux, used as the picker's start value

/** Accent colour for the guest page; null = standard Table ReFit bordeaux. */
export function BrandColorPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  const color = isValidBrandColor(value) ? value : null;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="color"
          aria-label="Huiskleur kiezen"
          className="h-12 w-16 cursor-pointer rounded-xl border border-border bg-transparent"
          value={color ?? DEFAULT_SWATCH}
          onChange={(e) => onChange(e.target.value.toLowerCase())}
        />
        <span
          className={`flex h-12 items-center rounded-xl px-5 font-semibold ${color ? "" : "bg-primary text-primary-foreground"}`}
          style={color ? { background: color, color: readableTextColor(color) } : undefined}
        >
          Voorbeeldknop
        </span>
        {color && (
          <Button type="button" variant="outline" className="h-12" onClick={() => onChange(null)}>
            Standaardkleur
          </Button>
        )}
      </div>
      <p className="text-sm text-muted-foreground">
        {color ? `Gekozen: ${color}. ` : "Standaard: bordeaux. "}
        Gasten zien deze kleur op knoppen en accenten.
      </p>
      {color && isTooDarkForBackground(color) && (
        <p className="text-sm text-destructive">
          Deze kleur is erg donker: knoppen vallen dan weg tegen de donkere achtergrond.
        </p>
      )}
    </div>
  );
}
