import { useState } from "react";
import { StepVisual, type StepIndex } from "./StepVisual";

const STEPS = [
  {
    number: "01",
    title: "Scan de houder",
    text: "Elke tafel heeft een houder met zout, peper en een vaste QR-code. Gasten hoeven niets te installeren.",
  },
  {
    number: "02",
    title: "Bestel in eigen taal",
    text: "De kaart opent direct in het Nederlands, Frans of Engels, met filter op de 14 EU-allergenen.",
  },
  {
    number: "03",
    title: "Direct in keuken & zaal",
    text: "Nieuwe rondes verschijnen live op het keukenscherm met timers. Afrekenen blijft via uw eigen kassa.",
  },
] as const;

const PILLARS = [
  {
    title: "Geen app nodig",
    text: "Werkt meteen in de browser na één scan.",
  },
  {
    title: "14 EU-allergenen",
    text: "Gasten verbergen in één tik gerechten die ze mijden.",
  },
  {
    title: "Ober of rekening vragen",
    text: "Eén tik aan tafel stuurt direct een melding naar de zaal.",
  },
  {
    title: "Uw eigen witte kassa",
    text: "Geen betalingen of kastickets in de app; alles blijft vertrouwd.",
  },
] as const;

export function HowItWorks() {
  const [active, setActive] = useState<StepIndex>(0);

  return (
    <section id="hoe-het-werkt" className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="max-w-xl">
          <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-5xl">
            Van houder tot keuken.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:mt-4 sm:text-lg">
            Snel voor gasten, rustig voor uw team.
          </p>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:mt-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14 xl:gap-16">
          <div
            className="divide-y divide-border border-y border-border"
            role="tablist"
            aria-label="Stappen"
          >
            {STEPS.map((step, index) => {
              const isActive = active === index;
              return (
                <div key={step.number}>
                  <button
                    id={`step-tab-${index}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="step-panel"
                    onClick={() => setActive(index as StepIndex)}
                    className="group flex w-full items-start gap-4 py-5 text-left transition-colors sm:gap-5 sm:py-6"
                  >
                    <span
                      className={`mt-0.5 text-sm font-semibold tabular-nums transition-colors ${
                        isActive ? "text-foreground" : "text-muted-foreground/60"
                      }`}
                    >
                      {step.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3
                        className={`text-lg font-bold tracking-tight transition-colors sm:text-xl ${
                          isActive
                            ? "text-foreground"
                            : "text-muted-foreground group-hover:text-foreground"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-[15px] leading-relaxed transition-colors sm:mt-2 ${
                          isActive ? "text-muted-foreground" : "text-muted-foreground/75"
                        }`}
                      >
                        {step.text}
                      </p>
                    </div>
                  </button>
                  {isActive && (
                    <div className="pb-6 lg:hidden">
                      <StepVisual step={index as StepIndex} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="hidden lg:block">
            <StepVisual step={active} panelId="step-panel" />
          </div>
        </div>

        <dl className="mt-12 grid gap-x-8 gap-y-6 border-t border-border pt-10 sm:mt-16 sm:grid-cols-2 sm:gap-y-8 sm:pt-12 lg:grid-cols-4">
          {PILLARS.map((item) => (
            <div key={item.title}>
              <dt className="text-base font-bold tracking-tight text-foreground">{item.title}</dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
