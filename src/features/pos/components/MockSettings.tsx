import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MockConfig, MockMode } from "../connectors/mock-config";

const MODES: { id: MockMode; label: string }[] = [
  { id: "success", label: "Altijd gelukt" },
  { id: "fail", label: "Altijd mislukt" },
  { id: "random", label: "Soms mislukt" },
];

/** Settings of the test POS: lets you demo both a working and a failing POS link. */
export function MockSettings({
  value,
  onChange,
}: {
  value: MockConfig;
  onChange: (v: MockConfig) => void;
}) {
  const percent = Math.round(value.failure_rate * 100);
  return (
    <fieldset className="space-y-3 rounded-xl border border-border p-3">
      <legend className="px-1 text-base font-semibold">Gedrag testkassa</legend>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Gedrag testkassa">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={value.mode === m.id}
            onClick={() => onChange({ ...value, mode: m.id })}
            className={`h-12 flex-1 rounded-xl px-4 font-semibold ${
              value.mode === m.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      {value.mode === "random" && (
        <div className="space-y-2">
          <Label htmlFor="mock-rate" className="text-base">
            Kans op mislukken (%)
          </Label>
          <Input
            id="mock-rate"
            type="number"
            min={0}
            max={100}
            className="h-12 text-base"
            value={percent}
            onChange={(e) =>
              onChange({
                ...value,
                failure_rate: Math.min(100, Math.max(0, Number(e.target.value) || 0)) / 100,
              })
            }
          />
        </div>
      )}
      <p className="text-sm text-muted-foreground">
        De testkassa stuurt niets naar een echte kassa. Alles wat verstuurd zou worden, zie je in
        het logboek hieronder.
      </p>
    </fieldset>
  );
}
