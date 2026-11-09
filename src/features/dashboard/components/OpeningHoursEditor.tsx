import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MAX_SLOTS_PER_DAY, WEEKDAYS, isOvernight, validateDay } from "../opening-hours";
import type { OpeningHours, Slot, Weekday } from "../types";

type Props = { value: OpeningHours; onChange: (v: OpeningHours) => void };

export function OpeningHoursEditor({ value, onChange }: Props) {
  const setDay = (day: Weekday, slots: Slot[]) => onChange({ ...value, [day]: slots });

  return (
    <div className="space-y-3">
      {WEEKDAYS.map(({ key, label }) => {
        const slots = value[key] ?? [];
        const error = validateDay(slots);
        return (
          <div key={key} className="space-y-2 rounded-2xl border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">{label}</span>
              {slots.length === 0 && <span className="text-muted-foreground">Gesloten</span>}
            </div>
            {slots.map((slot, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <Input type="time" aria-label={`${label} van`} className="h-12 w-32" value={slot[0]}
                  onChange={(e) => setDay(key, slots.map((s, j) => (j === i ? [e.target.value, s[1]] : s)))} />
                <span>tot</span>
                <Input type="time" aria-label={`${label} tot`} className="h-12 w-32" value={slot[1]}
                  onChange={(e) => setDay(key, slots.map((s, j) => (j === i ? [s[0], e.target.value] : s)))} />
                {slot[0] !== slot[1] && isOvernight(slot) && <span className="text-sm text-warning">tot na middernacht</span>}
                <Button variant="outline" className="h-12" onClick={() => setDay(key, slots.filter((_, j) => j !== i))}>Verwijderen</Button>
              </div>
            ))}
            {error && <p className="text-sm text-destructive">{error}</p>}
            {slots.length < MAX_SLOTS_PER_DAY && (
              <Button variant="secondary" className="h-12" onClick={() => setDay(key, [...slots, ["11:30", "14:30"]])}>
                Blok toevoegen
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
