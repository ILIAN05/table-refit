import { useId, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { AppWindow } from "../mockups/AppWindow";
import { DashboardMenu } from "../mockups/DashboardMenu";
import { FloorOverview } from "../mockups/FloorOverview";
import { KitchenBoard } from "../mockups/KitchenBoard";
import { Section, SectionHead } from "../ui/primitives";

const TABS = [
  {
    id: "keuken",
    label: "Keukenscherm",
    text: "Elke ronde verschijnt per tafel, met opmerkingen en keuzes. Standaard kleurt de timer na 10 minuten oranje en na 20 minuten rood.",
    url: "tablerefit.be/kitchen",
    screen: <KitchenBoard />,
  },
  {
    id: "zaal",
    label: "Zaaloverzicht",
    text: "Tafels die iemand nodig hebben staan bovenaan: ober geroepen, rekening gevraagd, eten klaar of nog in te boeken.",
    url: "tablerefit.be/staff",
    screen: <FloorOverview />,
  },
  {
    id: "dashboard",
    label: "Dashboard",
    text: "Menu, vertalingen, allergenen, tafels, QR-codes, personeel en openingsuren beheer je zelf, zonder ons te bellen.",
    url: "tablerefit.be/dashboard/menu",
    screen: <DashboardMenu />,
  },
] as const;

/** The product big: one app window, three screens behind click-only tabs. */
export function ProductTour() {
  const [active, setActive] = useState(0);
  const base = useId();
  const tab = TABS[active]!;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setActive(next);
    document.getElementById(`${base}-tab-${next}`)?.focus();
  };

  return (
    <Section id="product" labelledBy="product-title">
      <SectionHead
        id="product-title"
        title="Eén systeem voor keuken, zaal en zaakvoerder"
        intro="De gast bestelt aan tafel. Je team ziet meteen wat er moet gebeuren, op een tablet in de keuken en op de gsm in de zaal."
      />
      <div className="mb-6 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-center">
        <div
          role="tablist"
          aria-label="Schermen van Table ReFit"
          onKeyDown={onKey}
          className="grid w-full grid-cols-3 gap-1 rounded-full bg-site-surface p-1 sm:flex sm:w-fit lg:col-span-6"
        >
          {TABS.map((t, i) => (
            <button
              key={t.id}
              id={`${base}-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === active}
              aria-controls={`${base}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={cn(
                "site-focus min-h-11 rounded-full px-2 text-[14px] font-semibold transition-colors sm:px-5 sm:text-[15px]",
                i === active
                  ? "bg-foreground text-background"
                  : "text-site-muted hover:text-foreground",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-base text-site-muted lg:col-span-6 lg:col-start-7">{tab.text}</p>
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${active}`}>
        <AppWindow
          key={tab.id}
          url={tab.url}
          label={`${tab.label} van Table ReFit`}
          className="site-rise h-[560px] lg:h-[600px]"
        >
          {tab.screen}
        </AppWindow>
      </div>
    </Section>
  );
}
