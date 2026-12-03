import type { ReactNode } from "react";
import { TEAM } from "../../content/about";
import { FAIR } from "../../site-config";
import { KitchenTicket } from "../mockups/KitchenBoard";
import { QrTag } from "../mockups/QrTag";
import { KITCHEN_COLUMNS } from "../mockups/demo-data";
import { Section, SectionHead, SiteButton } from "../ui/primitives";

const FAIR_ROWS = [
  ["Datum", FAIR.dateLabel],
  ["Uur", FAIR.timeLabel],
  ["Locatie", `${FAIR.venue}, ${FAIR.street}, ${FAIR.postcode} ${FAIR.city}`],
  ["Organisator", FAIR.organiserNote],
] as const;

/** The date as a type moment over the practical details. */
export function FairCard() {
  return (
    <div className="flex h-full flex-col justify-between gap-10 rounded-[20px] bg-site-dark p-6 text-white sm:p-10">
      <p aria-hidden className="t-display leading-[0.85] text-[clamp(88px,9vw+24px,168px)]">
        14<span className="text-brand">.</span>12
      </p>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-2">
        {FAIR_ROWS.map(([k, v]) => (
          <div key={k}>
            <dt className="t-label text-white/60">{k}</dt>
            <dd className="mt-1 text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function StandCard({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <li className="flex flex-col">
      <div
        aria-hidden
        className="flex h-[280px] items-center justify-center overflow-hidden rounded-[20px] bg-site-surface p-6"
      >
        {children}
      </div>
      <h3 className="t-h3 mt-6">{title}</h3>
      <p className="mt-2 text-base text-site-muted">{text}</p>
    </li>
  );
}

export function StandSection({ upcoming }: { upcoming: boolean }) {
  const ticket = KITCHEN_COLUMNS[0]!.tickets[0]!;
  return (
    <Section id="stand" labelledBy="stand-title">
      <SectionHead
        id="stand-title"
        title={upcoming ? "Wat je aan onze stand ziet" : "Wat bezoekers aan onze stand zagen"}
        intro="We tonen ons prototype live, met een echte tafelhouder, een gsm en een keukenscherm."
      />
      <ul className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-6">
        <StandCard
          title="Zelf een QR-code scannen"
          text="Met je eigen gsm, zonder app. Het menu van de tafel opent meteen."
        >
          <QrTag table={4} className="w-[150px] rounded-[20px]" />
        </StandCard>
        <StandCard
          title="Je bestelling in de keuken zien"
          text="Volg hoe je bestelling van de tafel naar het keukenscherm gaat, met het juiste tafelnummer."
        >
          <KitchenTicket ticket={ticket} className="w-full max-w-[268px]" />
        </StandCard>
        <StandCard
          title="Praten met het team"
          text="Uitbaters uit de praktijk geven ons feedback. Daar zijn we het meest naar op zoek."
        >
          <div className="grid grid-cols-2 gap-2.5">
            {TEAM.map((m, i) => (
              <span
                key={m.name}
                className={
                  i === 0
                    ? "flex h-[84px] w-[84px] items-center justify-center rounded-full bg-brand font-display text-[28px] font-medium text-white"
                    : "flex h-[84px] w-[84px] items-center justify-center rounded-full bg-background font-display text-[28px] font-medium"
                }
              >
                {m.initials}
              </span>
            ))}
          </div>
        </StandCard>
      </ul>
    </Section>
  );
}

const GOALS = [
  {
    title: "Feedback uit de praktijk",
    text: "Wat werkt tijdens een drukke service, en wat niet? Dat horen we het liefst van uitbaters zelf.",
  },
  {
    title: "Zaken die willen testen",
    text: "Na de beurs testen we Table ReFit in echte horecazaken in Gent en het Waasland.",
  },
];

export function WhySection() {
  return (
    <Section id="waarom" tone="surface" labelledBy="why-title">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <h2 id="why-title" className="t-h2 max-w-[16ch]">
            Waarom we op de beurs staan
          </h2>
          <p className="t-lead measure mt-5 text-site-muted">
            Heb je een zaak met zitplaatsen, bij voorkeur met minstens een achttal tafels? Dan
            zoeken we jou voor onze pilot.
          </p>
          <SiteButton to="/demo-aanvragen" arrow className="mt-8">
            Demo aanvragen
          </SiteButton>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 sm:gap-6 lg:col-span-6 lg:col-start-7">
          {GOALS.map((g) => (
            <div key={g.title} className="border-t-2 border-foreground pt-5">
              <h3 className="t-h3">{g.title}</h3>
              <p className="mt-2 text-base text-site-muted">{g.text}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
