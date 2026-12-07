import type { ReactNode } from "react";
import { QrTag } from "../mockups/QrTag";
import { Section, SectionHead } from "../ui/primitives";

function Chip({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[12px] font-semibold ${dark ? "bg-[#0a0a0a] text-white" : "bg-white text-[#0a0a0a]"}`}
    >
      {children}
    </span>
  );
}

const STEPS: { title: string; text: string; visual: ReactNode }[] = [
  {
    title: "Scant de QR-code",
    text: "Elke tafel heeft een eigen code op de houder. De camera van de gsm volstaat.",
    visual: <QrTag className="w-[92px] rounded-[14px]" />,
  },
  {
    title: "Bekijkt menu en allergenen",
    text: "Met foto’s, keuzes en de 14 allergenen. Gasten verbergen zelf wat ze niet mogen.",
    visual: (
      <div className="app-ui flex max-w-[180px] flex-wrap justify-center gap-1.5">
        <Chip dark>Gluten</Chip>
        <Chip>Eieren</Chip>
        <Chip dark>Melk</Chip>
        <Chip>Selder</Chip>
        <Chip>Mosterd</Chip>
      </div>
    ),
  },
  {
    title: "Bestelt zelf",
    text: "Gerechten in het mandje, een opmerking erbij en bevestigen. Een tweede ronde kan altijd.",
    visual: (
      <div className="app-ui w-[176px] text-[13px]">
        <div className="flex justify-between px-1 font-bold">
          <span>Totaal</span>
          <span>€ 47,50</span>
        </div>
        <div className="mt-2.5 flex h-10 items-center justify-center rounded-full bg-[#0a0a0a] font-semibold text-white">
          Bestelling plaatsen
        </div>
      </div>
    ),
  },
  {
    title: "Komt in keuken en kassa",
    text: "Gekoppeld aan het juiste tafelnummer. Keuken en zaal zien meteen wat er moet gebeuren.",
    visual: (
      <div className="app-ui w-[176px] rounded-[16px] bg-white p-3 text-[12px]">
        <div className="flex items-center justify-between">
          <span className="text-[15px] font-bold">Tafel 4</span>
          <span className="rounded-full bg-[#f2f2f2] px-2 py-0.5 font-bold">1 min</span>
        </div>
        <p className="mt-1.5">
          <b>1×</b> Stoofvlees met frietjes
        </p>
        <p className="mt-2 w-fit rounded-full bg-[#0a0a0a] px-2 py-0.5 font-semibold text-white">
          Ingeboekt in kassa
        </p>
      </div>
    ),
  },
  {
    title: "Betaalt bij je team",
    text: "Bij de ober of aan de kassa, zoals in je zaak gebruikelijk. Met het kasticket van je eigen kassa.",
    visual: (
      <div className="app-ui w-[176px] space-y-2 text-[13px]">
        <div className="flex h-10 items-center justify-center rounded-full bg-white font-semibold">
          Rekening vragen
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <span className="flex h-8 items-center justify-center rounded-full bg-white font-semibold text-[#6b6b6b]">
            Contant
          </span>
          <span className="flex h-8 items-center justify-center rounded-full bg-[#0a0a0a] font-semibold text-white">
            Kaart
          </span>
        </div>
      </div>
    ),
  },
];

export function GuestSteps() {
  return (
    <Section id="werking" tone="surface" labelledBy="steps-title">
      <SectionHead
        id="steps-title"
        title="Zo bestelt een gast in vijf stappen"
        intro="Niets installeren en niet aanmelden. Wie liever bij de ober bestelt, kan dat altijd blijven doen."
      />
      <ol className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s.title} className="flex flex-col rounded-[20px] bg-background p-5">
            <div
              aria-hidden
              className="flex h-[152px] items-center justify-center rounded-[14px] bg-site-surface"
            >
              {s.visual}
            </div>
            <p className="t-label mt-5 tabular-nums text-brand-strong">Stap {i + 1}</p>
            <h3 className="mt-1.5 text-lg font-semibold leading-snug tracking-[-0.01em]">
              {s.title}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-site-muted">{s.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
