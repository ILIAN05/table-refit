import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Plus } from "lucide-react";
import { MENU_COPY, type PreviewLang } from "../preview-copy";
import { TableHolderGraphic } from "./TableHolderGraphic";

export function HeroShowcase({ demo }: { demo: boolean }) {
  const [lang, setLang] = useState<PreviewLang>("NL");
  const copy = MENU_COPY[lang];

  return (
    <div className="rounded-[32px] border border-border bg-muted p-4 sm:p-6 lg:p-7">
      <div className="grid gap-4 sm:grid-cols-[0.88fr_1.12fr] sm:items-stretch">
        <div className="flex flex-col gap-4">
          <div className="rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Tafelhouder
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                Tafel 4
              </span>
            </div>
            <div className="mt-3">
              <TableHolderGraphic />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Zout, peper en één vaste QR-code op tafel.
            </p>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-3xl border border-border bg-card p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                    Keukenscherm
                  </span>
                  <p className="mt-0.5 text-base font-bold tracking-tight">Tafel 4 · ronde 1</p>
                </div>
                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-bold tabular-nums">
                  1 min
                </span>
              </div>
              <ul className="mt-3 space-y-1 text-sm font-medium">
                <li>
                  <span className="font-bold">2×</span> Stoofvlees met frietjes
                </li>
                <li>
                  <span className="font-bold">1×</span> Duvel 33cl
                </li>
              </ul>
            </div>
            <p className="mt-3 rounded-xl bg-secondary px-3 py-1.5 text-xs font-semibold">
              Opmerking: Saus apart
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-[28px] border border-border bg-card p-5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.2)]">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight">
                  Bistro Devil&apos;s breath
                </p>
                <p className="text-xs text-muted-foreground">{copy.subtitle}</p>
              </div>
              <div
                className="flex shrink-0 rounded-full bg-secondary p-0.5"
                role="group"
                aria-label="Voorbeeldtaal"
              >
                {(["NL", "FR", "EN"] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    aria-pressed={lang === code}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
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

            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">
                {copy.filterLabel}:
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-semibold">
                {copy.filterChip}
              </span>
            </div>

            <div className="mt-4 divide-y divide-border rounded-2xl border border-border">
              <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{copy.dish1}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">€ 21,50</p>
                </div>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-primary-foreground">
                  2×
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{copy.dish2}</p>
                  <p className="text-xs tabular-nums text-muted-foreground">€ 16,00</p>
                </div>
                <span
                  aria-hidden
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-foreground"
                >
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </div>

              <div className="flex items-center justify-between gap-3 px-3.5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">Duvel 33cl</p>
                  <p className="text-xs tabular-nums text-muted-foreground">€ 5,20</p>
                </div>
                <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-primary-foreground">
                  1×
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-4">
            {demo ? (
              <Link
                to="/demo"
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <span>{copy.cta}</span>
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <div className="flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
                {copy.cta}
              </div>
            )}
            <p className="mt-2 text-center text-[11px] text-muted-foreground">{copy.posHint}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
