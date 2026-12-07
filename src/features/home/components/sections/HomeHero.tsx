import { Link } from "@tanstack/react-router";
import { FAIR, MAIN_ACTION, isFairUpcoming } from "../../site-config";
import { useLoopStep } from "../../hooks/useLoopStep";
import { FLOW_STEPS, FlowTicket, GuestFlowScreen } from "../mockups/GuestFlow";
import { PauseButton } from "../mockups/PauseButton";
import { PhoneFrame } from "../mockups/PhoneFrame";
import { Arrow, SiteButton } from "../ui/primitives";

const FACTS = [
  "Geen app of account voor gasten",
  "Menu in het Nederlands, Frans en Engels",
  "Eerst in Gent en het Waasland",
];

export function HomeHero() {
  const loop = useLoopStep(FLOW_STEPS, 2600, 5);
  return (
    <section aria-labelledby="hero-title" className="bg-background">
      <div className="site-wrap grid grid-cols-1 gap-10 pb-12 pt-10 sm:pt-14 lg:min-h-[calc(100svh-var(--nav))] lg:grid-cols-12 lg:gap-6 lg:pb-16 lg:pt-12">
        <div className="flex flex-col lg:col-span-5">
          {isFairUpcoming() && (
            <Link
              to="/step-up-fair"
              className="group mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-sm font-medium text-brand-strong"
            >
              <span className="site-dot-live h-2 w-2 rounded-full bg-brand" aria-hidden />
              Maandag {FAIR.shortDate} live op de {FAIR.name} in Gent
              <Arrow className="transition-transform duration-200 group-hover:translate-x-[3px]" />
            </Link>
          )}
          <h1 id="hero-title" className="t-h1">
            QR-bestellen aan tafel voor horecazaken
          </h1>
          <p className="t-lead measure mt-6 text-site-muted">
            Een houder met een eigen QR-code op elke tafel. Gasten bekijken het menu en bestellen
            zelf, de bestelling komt per tafel in keuken en kassa. Afrekenen blijft persoonlijk.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <SiteButton to={MAIN_ACTION.to} arrow>
              {MAIN_ACTION.label}
            </SiteButton>
            <SiteButton to="/hoe-het-werkt" variant="secondary">
              Bekijk hoe het werkt
            </SiteButton>
          </div>
          <ul className="mt-10 grid grid-cols-1 gap-3 border-t border-site-line pt-6 text-[15px] text-site-muted sm:grid-cols-3 sm:gap-6 lg:mt-auto">
            {FACTS.map((f) => (
              <li key={f} className="leading-snug">
                {f}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative h-[460px] overflow-hidden rounded-[20px] bg-site-surface sm:h-[600px] lg:col-span-6 lg:col-start-7 lg:h-auto lg:min-h-[560px]">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(70%_55%_at_75%_0%,oklch(0.95_0.03_30)_0%,transparent_70%)]"
          />
          <div className="absolute inset-x-0 top-8 flex justify-center sm:top-12 lg:left-auto lg:right-[9%] lg:top-12">
            <PhoneFrame
              label="De gastpagina op een gsm: menu, mandje, bevestigen en de status van de bestelling"
              className="[--phone:0.82] sm:[--phone:0.92] lg:[--phone:0.9] xl:[--phone:1]"
            >
              <GuestFlowScreen step={loop.step} />
            </PhoneFrame>
          </div>
          <div className="absolute bottom-6 left-6 hidden w-[272px] lg:block" aria-hidden>
            <FlowTicket step={loop.step} className="site-rise ring-1 ring-site-line" />
          </div>
          <PauseButton
            paused={loop.paused}
            onToggle={loop.toggle}
            className="absolute bottom-4 right-4 lg:bottom-6 lg:right-6"
          />
        </div>
      </div>
    </section>
  );
}
