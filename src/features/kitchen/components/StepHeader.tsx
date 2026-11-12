import { STATUS_LABELS, STEP_HINTS } from "../texts";

type Step = keyof typeof STEP_HINTS;

/** Column header that reads as one step in the flow: number, label, hint and count. */
export function StepHeader({ status, step, count }: { status: Step; step: number; count: number }) {
  return (
    <h2 className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 text-foreground">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primary-foreground">
        {step}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-bold leading-tight">{STATUS_LABELS[status]}</span>
        <span className="block truncate text-sm font-normal text-muted-foreground">{STEP_HINTS[status]}</span>
      </span>
      <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-secondary px-2 text-[15px] font-bold">{count}</span>
    </h2>
  );
}
