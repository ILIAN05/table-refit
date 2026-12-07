import { Link } from "@tanstack/react-router";
import { DATA_RIGHTS, GUEST_PRIVACY_POINTS, PRIVACY_TOC, PROCESSORS } from "../privacy-data";
import { LegalLayout } from "./LegalLayout";
import { ProcessingTable } from "./ProcessingTable";

const META = [
  "Opgesteld op 27 november 2026",
  "Contact: info@tablerefit.be",
  "AVG / GDPR (EU 2016/679)",
] as const;

export function PrivacyPage() {
  return (
    <LegalLayout
      active="privacy"
      title="Privacyverklaring"
      lead="Table ReFit verwerkt weinig persoonsgegevens, en enkel wat nodig is om bestellingen uit te voeren, te factureren en klanten te woord te staan."
      meta={META}
      toc={PRIVACY_TOC}
    >
      <section id="wie-zijn-wij" className="scroll-mt-8 space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          1. Wie zijn wij?
        </h2>
        <p>
          Table ReFit is de verwerkingsverantwoordelijke voor de gegevens in deze verklaring. Wij
          zijn een feitelijke vereniging van studenten, opgericht in het kader van de bachelorproef
          Bedrijfsmanagement aan Arteveldehogeschool. Onze zetel staat in{" "}
          <Link
            to="/voorwaarden"
            hash="art-1"
            className="font-medium text-foreground underline underline-offset-4"
          >
            art. 1.1 van onze algemene voorwaarden
          </Link>
          .
        </p>
        <dl className="grid gap-4 rounded-2xl border border-border bg-muted/40 p-5 text-sm sm:grid-cols-3">
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Website
            </dt>
            <dd className="mt-1 break-words font-medium text-foreground">tablerefit.be</dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              E-mail privacyvragen
            </dt>
            <dd className="mt-1 break-words font-medium text-foreground">
              <a href="mailto:info@tablerefit.be" className="underline underline-offset-4">
                info@tablerefit.be
              </a>
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Contactpersoon privacy
            </dt>
            <dd className="mt-1 break-words font-medium text-foreground">Mueez Zaidi</dd>
          </div>
        </dl>
        <p>Wij zijn niet verplicht een functionaris voor gegevensbescherming (DPO) aan te stellen.</p>
      </section>

      <section
        id="welke-gegevens"
        className="scroll-mt-8 space-y-4 border-t border-border pt-8 sm:pt-10"
      >
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          2. Welke gegevens gebruiken wij, waarom en hoelang?
        </h2>
        <p>
          Elk doel heeft zijn eigen rechtsgrond (art. 6 AVG) en bewaartermijn. Wij gebruiken
          gegevens enkel voor het doel waarvoor wij ze verzamelen.
        </p>
        <ProcessingTable />
        <p>
          Wij vragen geen gevoelige gegevens (zoals gezondheid of geloof) en nemen geen
          geautomatiseerde beslissingen over personen. Betalingsgegevens verwerken wij momenteel
          niet.
        </p>
      </section>

      <section
        id="delen-en-beveiliging"
        className="scroll-mt-8 space-y-4 border-t border-border pt-8 sm:pt-10"
      >
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          3. Met wie delen wij gegevens en hoe beveiligen wij ze?
        </h2>
        <p>
          Wij verkopen geen persoonsgegevens. Wij delen ze enkel met partijen die wij nodig hebben,
          en die ze enkel volgens onze instructies gebruiken (verwerkers):
        </p>
        <ul className="list-disc space-y-2 pl-5">
          {PROCESSORS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          Worden gegevens buiten de Europese Economische Ruimte verwerkt, dan gebeurt dat enkel met
          passende waarborgen, zoals standaardcontractbepalingen van de Europese Commissie.
        </p>
        <p>
          <strong className="font-semibold text-foreground">Beveiliging:</strong> toegang enkel voor
          de teamleden die het nodig hebben, wachtwoordbeheer met tweestapsverificatie, wachtwoorden
          van klantaccounts versleuteld opgeslagen, en gegevens enkel via beveiligde verbindingen
          (https). Gaat er toch iets mis, dan melden wij een datalek binnen 72 uur aan de
          Gegevensbeschermingsautoriteit en verwittigen wij de betrokkenen als het risico hoog is.
        </p>
      </section>

      <section
        id="jouw-rechten"
        className="scroll-mt-8 space-y-4 border-t border-border pt-8 sm:pt-10"
      >
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          4. Jouw rechten
        </h2>
        <p>
          Je mag ons via{" "}
          <a
            href="mailto:info@tablerefit.be"
            className="font-medium text-foreground underline underline-offset-4"
          >
            info@tablerefit.be
          </a>{" "}
          altijd het volgende vragen:
        </p>
        <ul className="space-y-2.5 pl-1">
          {DATA_RIGHTS.map((right) => (
            <li key={right.title}>
              <strong className="font-semibold text-foreground">{right.title}:</strong> {right.text}
            </li>
          ))}
        </ul>
        <p>
          Wij antwoorden binnen 1 maand. Om je identiteit te controleren, kunnen wij je om
          bijkomende informatie vragen. Het gebruik van je rechten is gratis, tenzij je vraag
          kennelijk ongegrond of buitensporig is.
        </p>
        <p className="break-words">
          <strong className="font-semibold text-foreground">Klacht?</strong> Neem eerst contact met
          ons op. Je kan ook klacht indienen bij de Gegevensbeschermingsautoriteit, Drukpersstraat
          35, 1000 Brussel,{" "}
          <a
            href="mailto:contact@apd-gba.be"
            className="font-medium text-foreground underline underline-offset-4"
          >
            contact@apd-gba.be
          </a>
          ,{" "}
          <a
            href="https://www.gegevensbeschermingsautoriteit.be"
            target="_blank"
            rel="noreferrer"
            className="break-all font-medium text-foreground underline underline-offset-4 sm:break-normal"
          >
            www.gegevensbeschermingsautoriteit.be
          </a>
          .
        </p>
      </section>

      <section
        id="gasten-en-wijzigingen"
        className="scroll-mt-8 space-y-4 border-t border-border pt-8 sm:pt-10"
      >
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          5. Gasten van restaurants en wijzigingen
        </h2>
        <p>
          Wanneer een gast de QR-code op tafel scant en via ons systeem bestelt, bepaalt het
          restaurant waarom en hoe de gegevens worden gebruikt. Het restaurant is dan de
          verwerkingsverantwoordelijke en Table ReFit de verwerker. Wij gebruiken die gegevens enkel
          om het systeem voor het restaurant te laten werken, en niet voor eigen doeleinden.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          {GUEST_PRIVACY_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p>
          Onze privacyverklaring staat op tablerefit.be en wordt vermeld in onze{" "}
          <Link
            to="/voorwaarden"
            className="font-medium text-foreground underline underline-offset-4"
          >
            algemene voorwaarden
          </Link>{" "}
          en offertes. Wij kunnen ze aanpassen; de datum bovenaan geeft de laatste versie aan. Table
          ReFit bestaat als project tot 31 augustus 2027: daarna is er een mogelijkheid dat we
          verder doen met dit project. Anders wissen wij de gegevens, tenzij een wet ons verplicht
          ze langer te bewaren.
        </p>
      </section>
    </LegalLayout>
  );
}
