import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { MENU_COPY, type PreviewLang } from "../preview-copy";

export function HeroPhonePreview({ demo }: { demo: boolean }) {
  const [lang, setLang] = useState<PreviewLang>("NL");
  const copy = MENU_COPY[lang];

  return (
    <div className="rounded-[28px] bg-muted p-4 sm:rounded-[36px] sm:p-8 lg:p-6 xl:p-10">
      <div className="mx-auto w-full max-w-[336px] rounded-[28px] border border-black/8 bg-card p-5 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.22)] sm:rounded-[32px] sm:p-6">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-border" aria-hidden />

        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold tracking-tight">Bistro Devil&apos;s breath</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{copy.table}</p>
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
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition-colors ${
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

        <ul className="mt-5 divide-y divide-border sm:mt-6">
          <li className="flex items-center justify-between gap-3 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold">{copy.dish1}</p>
              <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">€ 21,50</p>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              2
            </span>
          </li>
          <li className="flex items-center justify-between gap-3 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold">{copy.dish2}</p>
              <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">€ 16,00</p>
            </div>
            <span
              aria-hidden
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground"
            >
              <Plus className="h-3.5 w-3.5" />
            </span>
          </li>
          <li className="flex items-center justify-between gap-3 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold">Duvel 33cl</p>
              <p className="mt-0.5 text-xs tabular-nums text-muted-foreground">€ 5,20</p>
            </div>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              1
            </span>
          </li>
        </ul>

        <div className="mt-5">
          {demo ? (
            <Link
              to="/demo"
              className="flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {copy.cta}
            </Link>
          ) : (
            <div className="flex h-11 w-full items-center justify-center rounded-full bg-primary px-4 text-center text-sm font-semibold text-primary-foreground">
              {copy.cta}
            </div>
          )}
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground sm:mt-5">{copy.hint}</p>
    </div>
  );
}
