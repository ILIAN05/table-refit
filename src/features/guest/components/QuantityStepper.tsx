export function QuantityStepper({ value, min = 1, max, onChange, label }: { value: number; min?: number; max: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="flex items-center gap-2" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= min}
        className="h-11 w-11 rounded-full bg-secondary text-xl font-bold text-secondary-foreground disabled:opacity-40" aria-label="−">
        −
      </button>
      <span className="w-8 text-center text-lg font-semibold text-foreground">{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} disabled={value >= max}
        className="h-11 w-11 rounded-full bg-secondary text-xl font-bold text-secondary-foreground disabled:opacity-40" aria-label="+">
        +
      </button>
    </div>
  );
}
