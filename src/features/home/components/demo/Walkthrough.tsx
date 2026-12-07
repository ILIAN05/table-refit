import { useState } from "react";
import { cn } from "@/lib/utils";
import { PhoneFrame } from "../mockups/PhoneFrame";
import { Arrow, Section, SectionHead } from "../ui/primitives";
import { WALK_STEPS, type Actor } from "./walkthrough-steps";

const LAST = WALK_STEPS.length - 1;

function SideLabel({ children, active }: { children: string; active: boolean }) {
  return (
    <span
      className={cn(
        "mb-4 inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-200",
        active ? "bg-foreground text-background" : "bg-site-surface text-site-muted",
      )}
    >
      {active && <span aria-hidden className="site-dot-live h-1.5 w-1.5 rounded-full bg-brand" />}
      {children}
    </span>
  );
}

function Stage({ index }: { index: number }) {
  const step = WALK_STEPS[index]!;
  const is = (a: Actor) => step.actor === a;
  return (
    <div className="flex h-full flex-col items-center gap-8 rounded-[20px] bg-background px-5 py-8 sm:flex-row sm:items-start sm:justify-center sm:gap-10 sm:px-8 lg:gap-14">
      <div className="flex flex-col items-center">
        <SideLabel active={is("guest")}>Gsm van de gast</SideLabel>
        <PhoneFrame
          label={`Gsm van de gast: ${step.title}`}
          className="[--phone:0.8] sm:[--phone:0.86]"
        >
          <div key={index} className="site-rise">
            {step.phone}
          </div>
        </PhoneFrame>
      </div>
      <div className="flex w-full max-w-[320px] flex-col items-center sm:pt-0">
        <SideLabel active={is("team")}>{step.teamLabel}</SideLabel>
        <div key={index} className="site-rise w-full">
          {step.team}
        </div>
      </div>
    </div>
  );
}

/** Click-only walkthrough of one table visit: the guest's phone beside what the team sees. */
export function Walkthrough() {
  const [index, setIndex] = useState(0);
  const step = WALK_STEPS[index]!;
  const go = (i: number) => setIndex(Math.max(0, Math.min(LAST, i)));

  return (
    <Section id="rondleiding" tone="surface" labelledBy="walk-title">
      <SectionHead
        id="walk-title"
        title="Eén bestelling van tafel tot kassa"
        intro="Dit tonen we in de demo. Klik door de acht stappen van een tafelbezoek en zie de gsm van de gast naast wat je team ziet."
      />
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-6">
        <div className="flex flex-col lg:col-span-4">
          <ol className="hidden border-t border-site-line lg:block">
            {WALK_STEPS.map((s, i) => (
              <li key={s.title} className="border-b border-site-line">
                <button
                  type="button"
                  aria-current={i === index ? "step" : undefined}
                  onClick={() => go(i)}
                  className={cn(
                    "site-focus flex w-full items-baseline gap-4 py-3.5 text-left transition-colors",
                    i === index ? "text-foreground" : "text-site-muted hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "w-6 shrink-0 text-[13px] font-semibold tabular-nums",
                      i === index && "text-brand-strong",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[17px] font-semibold tracking-[-0.01em]">{s.title}</span>
                </button>
                {i === index && (
                  <p className="-mt-1 pb-4 pl-10 text-base text-site-muted">{s.text}</p>
                )}
              </li>
            ))}
          </ol>
          <div className="lg:hidden">
            <p className="t-label text-site-muted">
              Stap {index + 1} van {WALK_STEPS.length}
            </p>
            <h3 className="t-h3 mt-2">{step.title}</h3>
            <p className="mt-2 text-base text-site-muted">{step.text}</p>
          </div>
          <p aria-live="polite" className="sr-only">
            Stap {index + 1} van {WALK_STEPS.length}: {step.title}. {step.text}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              className="site-btn site-btn--secondary disabled:pointer-events-none disabled:opacity-40"
            >
              Vorige stap
            </button>
            {index < LAST ? (
              <button
                type="button"
                onClick={() => go(index + 1)}
                className="site-btn site-btn--primary"
              >
                Volgende stap
                <Arrow />
              </button>
            ) : (
              <button type="button" onClick={() => go(0)} className="site-btn site-btn--primary">
                Opnieuw bekijken
              </button>
            )}
          </div>
        </div>
        <div className="lg:col-span-8">
          <Stage index={index} />
        </div>
      </div>
    </Section>
  );
}
