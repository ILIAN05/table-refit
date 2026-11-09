import { Checkbox } from "@/components/ui/checkbox";
import { ALLERGENS, allergenName } from "@/features/guest/i18n-data";

export function AllergenChecklist({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (code: string, on: boolean) => onChange(on ? [...value, code] : value.filter((c) => c !== code));
  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold">Allergenen</legend>
      <div className="grid grid-cols-2 gap-2">
        {ALLERGENS.map((code) => (
          <label key={code} className="flex min-h-12 items-center gap-3 rounded-xl bg-secondary px-3">
            <Checkbox checked={value.includes(code)} onCheckedChange={(v) => toggle(code, v === true)} />
            <span>{allergenName(code, "nl")}</span>
          </label>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">Het restaurant is zelf verantwoordelijk voor correcte allergeneninformatie.</p>
    </fieldset>
  );
}
