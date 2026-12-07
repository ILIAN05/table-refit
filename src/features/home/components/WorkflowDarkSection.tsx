import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { WORKFLOW_PILLARS, WORKFLOW_STEPS } from "../home-data";
import { Reveal } from "./Reveal";

export function WorkflowDarkSection({ demo }: { demo: boolean }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = WORKFLOW_STEPS[activeIndex] ?? WORKFLOW_STEPS[0];

  return (
    <section
      id="hoe-het-werkt"
      className="bg-[var(--home-charcoal)] py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-14">
        <Reveal>
          <div className="mb-9 flex flex-col justify-between gap-5 md:mb-11 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#9fa59b]">
                02 / Hoe het werkt
              </p>
              <h2 className="mt-3 text-[clamp(34px,4.3vw,58px)] font-bold leading-[1.05] tracking-[-0.04em] text-white">
                Van scan tot service.
              </h2>
            </div>
            <p className="max-w-[320px] text-[14.5px] leading-[1.68] text-[#a5aaa2]">
              Technologie op de achtergrond. Meer aandacht voor uw gasten op de voorgrond.
            </p>
          </div>
        </Reveal>

        {/* Interactive 5-step process rail */}
        <div
          className="mb-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Vijf stappen van tafel tot bediening"
        >
          {WORKFLOW_STEPS.map((step, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={step.index}
                id={`workflow-tab-${step.index}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="workflow-detail-panel"
                onClick={() => setActiveIndex(index)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-[9px] border px-3.5 py-2 text-[12px] font-semibold transition-colors ${
                  isActive
                    ? "border-[#4b5447] bg-[#252a24] text-white"
                    : "border-[var(--home-charcoal-line)] bg-[var(--home-charcoal-surface)] text-[#a5aaa2] hover:border-[#424840] hover:text-white"
                }`}
              >
                <span className={isActive ? "text-[#c2d1b6]" : "text-[#7c8279]"}>{step.index}</span>
                <span>{step.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Synchronized active step highlight strip */}
        {currentStep && (
          <div
            id="workflow-detail-panel"
            role="tabpanel"
            aria-labelledby={`workflow-tab-${currentStep.index}`}
            className="mb-4 flex flex-col justify-between gap-4 rounded-[12px] border border-[var(--home-charcoal-line)] bg-[var(--home-charcoal-surface)] p-5 sm:flex-row sm:items-center sm:px-6 sm:py-5"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold tracking-[0.12em] text-[#9fa59b]">
                {currentStep.actor}
              </p>
              <p className="mt-1.5 text-[20px] font-bold tracking-[-0.03em] text-white sm:text-[22px]">
                {currentStep.title}
              </p>
              <p className="mt-1.5 max-w-[600px] text-[13.5px] leading-[1.6] text-[#a9aea6]">
                {currentStep.description}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-[#3c4439] bg-[#232822] px-3.5 py-1.5 text-[11.5px] font-medium text-[#c5d4b9] sm:self-center">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--home-sage-500)]" aria-hidden />
              {currentStep.detail}
            </span>
          </div>
        )}

        {/* Signature 3-column hairline architectural grid matching prototype */}
        <div className="grid gap-px overflow-hidden rounded-[12px] border border-[var(--home-charcoal-line)] bg-[var(--home-charcoal-line)] md:grid-cols-3">
          {WORKFLOW_PILLARS.map((pillar) => (
            <div
              key={pillar.tag}
              className="flex min-h-[192px] flex-col justify-between bg-[var(--home-charcoal-surface)] p-6 sm:p-7"
            >
              <div>
                <p className="text-[11px] font-semibold tracking-[0.08em] text-[#9a9f97]">
                  {pillar.tag}
                </p>
                <h3 className="mt-5 text-[23px] font-bold tracking-[-0.035em] text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[#a5aaa2]">{pillar.text}</p>
              </div>
              <p className="mt-6 text-[11px] font-medium tracking-[0.03em] text-[#b8c6ae]">
                {pillar.meta}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#simulatie"
            className="home-btn-light inline-flex h-12 items-center gap-2.5 rounded-[10px] px-5 text-[13.5px] font-semibold"
          >
            Test de bestelervaring
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          {demo && (
            <Link
              to="/demo"
              className="inline-flex h-12 items-center gap-2 rounded-[10px] border border-[#3a3f39] px-5 text-[13.5px] font-semibold text-[#d5dad2] transition-colors hover:border-[#555c53] hover:text-white"
            >
              Open volledige demo
              <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
