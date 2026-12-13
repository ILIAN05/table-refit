import { Link } from "@tanstack/react-router";
import { ArrowDown, ArrowUpRight, Check, Clock, MonitorCheck, Smartphone } from "lucide-react";
import type { OrderQuantities } from "../home-data";
import { HeroProductStage } from "./HeroProductStage";

const MICRO_POINTS = [
  "Geen app nodig",
  "Meertalig menu & allergenen",
  "Eigen witte kassa",
] as const;

const VALUE_STRIP = [
  {
    icon: Smartphone,
    title: "Bestellen via de eigen smartphone",
  },
  {
    icon: MonitorCheck,
    title: "Rechtstreeks naar keuken & bar",
  },
  {
    icon: Clock,
    title: "Meer ruimte voor persoonlijke service",
  },
] as const;

export function HeroSection({
  demo,
  onViewOrder,
}: {
  demo: boolean;
  onViewOrder: (quantities: OrderQuantities) => void;
}) {
  return (
    <section className="mx-auto max-w-[1280px] px-5 pt-10 sm:px-8 sm:pt-14 lg:px-14 lg:pt-[72px]">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)] lg:gap-10 xl:gap-12">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--home-muted)]">
            <span className="h-2 w-2 rounded-full bg-[var(--home-sage-500)]" aria-hidden />
            Slimme horeca · Menselijke service
          </p>

          <h1 className="mt-5 text-[clamp(42px,5.3vw,76px)] font-bold leading-[1.01] tracking-[-0.042em] text-[var(--home-ink)] sm:mt-6">
            <span className="block">Meer tijd</span>
            <span className="block">voor uw gasten.</span>
            <span className="block text-[var(--home-muted-display)]">Minder tijd voor</span>
            <span className="block text-[var(--home-muted-display)]">bestellingen.</span>
          </h1>

          <p className="mt-6 max-w-[440px] text-[16.5px] leading-[1.62] text-[var(--home-muted)] sm:text-[17.5px]">
            Bestellen aan tafel via QR, zonder app. Eén peper- en zouthouder verbindt uw gasten,
            bediening en keuken in één systeem. Afrekenen blijft via uw eigen kassa.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-8">
            {demo ? (
              <Link
                to="/demo"
                className="home-btn-primary inline-flex h-12 items-center gap-3 rounded-[10px] px-5 text-[13.5px] font-semibold"
              >
                Probeer de demo
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <Link
                to="/login"
                className="home-btn-primary inline-flex h-12 items-center gap-3 rounded-[10px] px-5 text-[13.5px] font-semibold"
              >
                Aanmelden
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
            <a
              href="#hoe-het-werkt"
              className="home-btn-secondary inline-flex h-12 items-center gap-2.5 rounded-[10px] px-5 text-[13.5px] font-semibold"
            >
              Zo werkt het
              <ArrowDown className="h-3.5 w-3.5 text-[var(--home-muted)]" aria-hidden />
            </a>
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-[var(--home-muted)]">
            {MICRO_POINTS.map((point) => (
              <li key={point} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[var(--home-sage-700)]" aria-hidden />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <HeroProductStage onViewOrder={onViewOrder} />
      </div>

      <div className="mt-10 grid border-y border-[var(--home-line)] py-5 md:mt-12 md:grid-cols-3 md:py-6">
        {VALUE_STRIP.map(({ icon: Icon, title }, index) => (
          <div
            key={title}
            className={`flex items-center gap-3 py-2 text-[13.5px] font-semibold text-[var(--home-ink)] md:py-0 ${
              index === 0 ? "md:pr-6" : index === 1 ? "md:px-6" : "md:pl-6"
            } ${index < 2 ? "md:border-r md:border-[var(--home-line)]" : ""}`}
          >
            <Icon
              className="h-5 w-5 shrink-0 stroke-[1.6] text-[var(--home-sage-750)]"
              aria-hidden
            />
            <span>{title}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
