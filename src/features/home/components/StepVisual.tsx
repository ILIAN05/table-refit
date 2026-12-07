import { useState } from "react";
import { MENU_COPY, type PreviewLang } from "../preview-copy";
import { TableHolderGraphic } from "./TableHolderGraphic";

export type StepIndex = 0 | 1 | 2;

export function StepVisual({ step, panelId }: { step: StepIndex; panelId?: string }) {
  const [lang, setLang] = useState<PreviewLang>("NL");
  const copy = MENU_COPY[lang];

  return (
    <div
      id={panelId}
      role={panelId ? "tabpanel" : undefined}
      aria-labelledby={panelId ? `step-tab-${step}` : undefined}
      className="flex items-center justify-center rounded-[28px] bg-muted p-4 sm:rounded-[36px] sm:p-8 lg:min-h-[380px] lg:p-10"
    >
      {step === 0 && (
        <div className="w-full max-w-[360px] rounded-3xl bg-card p-6 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)] sm:p-7">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">Tafelhouder</span>
            <span className="whitespace-nowrap rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
              Tafel 4
            </span>
          </div>
          <div className="my-5 sm:my-6">
            <TableHolderGraphic />
          </div>
          <p className="text-center text-sm text-muted-foreground">
            Zout, peper en één vaste QR-code op tafel.
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="w-full max-w-[360px] rounded-3xl bg-card p-6 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)] sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm font-bold tracking-tight">Menukaart</span>
            <div
              className="flex shrink-0 rounded-full bg-secondary p-0.5"
              role="group"
              aria-label="Taalkeuze voorbeeld"
            >
              {(["NL", "FR", "EN"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold transition-colors sm:px-2.5 ${
                    lang === code
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground">
              {copy.allergen1}
            </span>
            <span className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-medium text-foreground">
              {copy.allergen2}
            </span>
          </div>

          <ul className="mt-5 divide-y divide-border border-t border-border">
            <li className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <span className="min-w-0 truncate font-semibold">{copy.dish1}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">€ 21,50</span>
            </li>
            <li className="flex items-center justify-between gap-3 py-3.5 text-sm">
              <span className="min-w-0 truncate font-semibold">{copy.dish2}</span>
              <span className="shrink-0 tabular-nums text-muted-foreground">€ 16,00</span>
            </li>
          </ul>
        </div>
      )}

      {step === 2 && (
        <div className="w-full max-w-[360px] rounded-3xl bg-card p-6 shadow-[0_20px_50px_-30px_rgba(0,0,0,0.2)] sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xl font-bold tracking-tight">Tafel 4</p>
              <p className="mt-0.5 text-sm text-muted-foreground">19:14 · ronde 1</p>
            </div>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-secondary px-3 py-1 text-xs font-bold tabular-nums">
              1 min
            </span>
          </div>

          <ul className="mt-5 space-y-2.5 border-t border-border pt-5 text-base">
            <li className="flex items-baseline gap-2.5">
              <span className="font-bold tabular-nums">2×</span>
              <span className="font-semibold">Stoofvlees &amp; friet</span>
            </li>
            <li className="flex items-baseline gap-2.5">
              <span className="font-bold tabular-nums">1×</span>
              <span className="font-semibold">Duvel 33cl</span>
            </li>
          </ul>

          <p className="mt-4 rounded-2xl bg-secondary px-3.5 py-2.5 text-sm font-medium">
            Saus apart
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
            <span>Status: in bereiding</span>
            <span>Afrekenen via kassa</span>
          </div>
        </div>
      )}
    </div>
  );
}
