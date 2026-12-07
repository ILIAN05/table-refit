import { REGION } from "../../site-config";
import { Section, SectionHead } from "../ui/primitives";

const TYPES = ["Restaurants", "Brasserieën", "Lunchbars", "Koffiezaken"];

const FIT = [
  "Echte zitplaatsen, bij voorkeur minstens een achttal tafels",
  "De zaakvoerder of uitbater beslist zelf over inrichting en werking",
  "Het team neemt bestellingen aan tafel op, vooral tijdens de lunch- of dinerdrukte",
];

const WHY = [
  "De mediaan winstmarge van Belgische horecazaken bedroeg in 2023 slechts 2,1%. Een investering moet dus duidelijk iets opleveren.",
  "VDAB noemt horecapersoneel in 2025 nog steeds een knelpuntberoep. Elke minuut die je team wint, telt.",
  "In België had 94,2% van de horecabedrijven in 2024 hoogstens negen werknemers: zaken waar de uitbater zelf meewerkt.",
];

export function AudienceSection() {
  return (
    <Section id="voor-wie" tone="surface" labelledBy="audience-title">
      <SectionHead
        id="audience-title"
        title="Gemaakt voor zelfstandige zaken met zitplaatsen"
        intro="Grote ketens, franchises, hotelgroepen en afhaalzaken zonder zitplaatsen vallen in deze eerste fase buiten onze doelgroep."
      />
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <ul className="flex flex-wrap gap-2">
            {TYPES.map((t) => (
              <li key={t} className="rounded-full bg-background px-4 py-2 text-base font-semibold">
                {t}
              </li>
            ))}
          </ul>
          <ul className="mt-8 divide-y divide-site-line border-y border-site-line">
            {FIT.map((f) => (
              <li key={f} className="py-4 text-base">
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="t-label text-site-muted">Eerst in</p>
          <p className="t-display mt-3 max-w-[11ch] text-[clamp(52px,4.4vw+20px,104px)]">
            {REGION}
          </p>
          <p className="measure mt-6 text-base text-site-muted">
            Dichtbij genoeg om langs te komen, het prototype te tonen en samen te testen. Vlaanderen
            telde eind 2024 19.523 eetgelegenheden.
          </p>
          <ul className="mt-8 space-y-4">
            {WHY.map((w) => (
              <li key={w} className="measure border-l-2 border-brand pl-4 text-base">
                {w}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
