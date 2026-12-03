import { POS_POINTS, SAFETY_ITEMS } from "../../content/how";
import { FlowDiagram } from "../mockups/FlowDiagram";
import { QrTag } from "../mockups/QrTag";
import { Section, SectionHead } from "../ui/primitives";

const HOLDER_ITEMS = [
  "Een houder voor zout en peper met de QR-code van die tafel",
  "Elke code is uniek per tafel, met het tafelnummer eronder",
  "Gegraveerd met extra foutcorrectie, zodat de code leesbaar blijft bij kleine slijtage",
  "Formaten van 3,5 × 4,5 cm, of 2,5 × 3 cm voor de kleine houder",
  "Op vraag met het logo van je zaak",
];

export function HolderSection() {
  return (
    <Section id="tafelhouder" labelledBy="holder-title">
      <SectionHead
        id="holder-title"
        title="De tafelhouder met een eigen code per tafel"
        intro="Scannen opent meteen het menu van die ene tafel. Zo weet de keuken altijd voor welke tafel een bestelling is."
      />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <ul className="divide-y divide-site-line self-start border-y border-site-line lg:col-span-5">
          {HOLDER_ITEMS.map((item) => (
            <li key={item} className="py-3.5 text-base leading-snug">
              {item}
            </li>
          ))}
        </ul>
        <div
          aria-hidden
          className="flex min-h-[380px] items-end justify-center gap-6 rounded-[20px] bg-site-surface p-8 sm:gap-10 lg:col-span-6 lg:col-start-7"
        >
          {/* the two holder formats side by side, to scale: 35 × 45 mm and 25 × 30 mm */}
          <QrTag table={4} className="w-[150px] rounded-[20px] sm:w-[210px] sm:rounded-[22px]" />
          <QrTag table={12} className="w-[107px] rounded-[16px] sm:w-[150px] sm:rounded-[18px]" />
        </div>
      </div>
    </Section>
  );
}

export function SafetySection() {
  return (
    <Section id="kassa" tone="surface" labelledBy="safety-title">
      <SectionHead
        id="safety-title"
        title="Kassakoppeling en controles"
        intro="Bestellingen gaan per tafel naar je kassa. Elke bestelling wordt op de server gecontroleerd, niet alleen op de gsm van de gast."
      />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <ul className="divide-y divide-site-line self-start border-y border-site-line lg:col-span-5">
          {POS_POINTS.map((p) => (
            <li key={p.title} className="py-5">
              <h3 className="text-lg font-semibold tracking-[-0.01em]">{p.title}</h3>
              <p className="mt-1.5 text-base text-site-muted">{p.text}</p>
            </li>
          ))}
        </ul>
        <div className="lg:col-span-7">
          <FlowDiagram className="bg-background" />
        </div>
      </div>
      <h3 className="t-h3 mt-20">Ingebouwde controles</h3>
      <ul className="mt-6 grid grid-cols-1 gap-x-6 sm:grid-cols-2">
        {SAFETY_ITEMS.map((s) => (
          <li key={s} className="border-t border-site-line py-4 text-base">
            {s}
          </li>
        ))}
      </ul>
    </Section>
  );
}
