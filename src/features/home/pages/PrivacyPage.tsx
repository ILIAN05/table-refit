import type { ReactNode } from "react";
import { SiteLayout } from "../components/layout/SiteLayout";
import { CONTACT_EMAIL, FORM_ACCESS_KEY } from "../site-config";

const UPDATED = "3 december 2026";

const Mail = () => (
  <a href={`mailto:${CONTACT_EMAIL}`} className="site-link font-semibold text-foreground">
    {CONTACT_EMAIL}
  </a>
);

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid grid-cols-1 gap-3 border-t border-site-line py-8 lg:grid-cols-12 lg:gap-6">
      <h2 className="t-h3 lg:col-span-4">{title}</h2>
      <div className="measure space-y-3 text-base leading-relaxed text-site-muted lg:col-span-8 [&_strong]:font-semibold [&_strong]:text-foreground">
        {children}
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <SiteLayout showClose={false}>
      <article
        aria-labelledby="page-title"
        className="site-wrap pb-24 pt-12 sm:pt-16 lg:pb-32 lg:pt-20"
      >
        <h1 id="page-title" className="t-h1">
          Privacyverklaring
        </h1>
        <p className="t-lead measure mt-6 text-site-muted">
          Wie we zijn, welke gegevens we via deze website en onze bestelapp verwerken, en wat je
          rechten zijn. Laatst bijgewerkt op {UPDATED}.
        </p>
        <div className="mt-14">
          <Block title="Wie we zijn">
            <p>
              Table ReFit is een project van vier studenten binnen het vak KMO-Management. Voor
              vragen over je gegevens bereik je ons via <Mail />.
            </p>
          </Block>
          <Block title="Het contactformulier">
            <p>
              Als je een demo aanvraagt of ons een bericht stuurt, verwerken we wat je invult: je
              naam, je e-mailadres, de naam van je zaak en wat je er verder bij schrijft, zoals je
              gemeente, je kassasysteem of je telefoonnummer.
            </p>
            <p>
              We gebruiken die gegevens alleen om je te antwoorden, een demo af te spreken en na te
              gaan of je kassasysteem kan aansluiten. De grondslag is je toestemming, die je bij het
              versturen geeft en altijd kan intrekken.
            </p>
            {FORM_ACCESS_KEY ? (
              <p>
                Het formulier wordt verstuurd via <strong>Web3Forms</strong>, een dienst die het
                bericht als e-mail aan ons doorstuurt. Web3Forms treedt daarbij op als verwerker in
                onze opdracht.
              </p>
            ) : (
              <p>
                Het formulier opent je eigen mailprogramma met je bericht ingevuld. Je stuurt het
                zelf naar ons e-mailadres.
              </p>
            )}
          </Block>
          <Block title="Bestellen aan tafel">
            <p>
              Gasten die via de QR-code bestellen, maken geen account. We vragen hen geen naam,
              e-mailadres of telefoonnummer. Een bestelling bevat de tafel, de gerechten met hun
              keuzes en een eventuele opmerking.
            </p>
            <p>
              Op de gsm van de gast bewaren we alleen wat nodig is om de pagina te laten werken,
              zoals de gekozen taal en het mandje. Betalen gebeurt nooit via Table ReFit, dus we
              verwerken geen bankgegevens.
            </p>
          </Block>
          <Block title="Personeel van deelnemende zaken">
            <p>
              Medewerkers melden zich aan met een e-mailadres en wachtwoord. We gebruiken die
              gegevens alleen om hen toegang te geven tot de schermen van hun zaak.
            </p>
          </Block>
          <Block title="Cookies en statistieken">
            <p>
              Deze website plaatst geen cookies voor statistieken of advertenties. De lettertypes
              komen van onze eigen server, niet van Google of een andere externe dienst.
            </p>
          </Block>
          <Block title="Hoe lang we gegevens bewaren">
            <p>
              Berichten via het formulier bewaren we zolang we met je in contact zijn over een demo
              of de pilot, en daarna niet langer dan nodig. Wil je dat we ze eerder wissen, laat het
              ons weten.
            </p>
          </Block>
          <Block title="Delen met anderen">
            <p>
              We verkopen je gegevens niet en geven ze niet door voor marketing. Voor hosting, de
              database en het versturen van e-mail werken we met dienstverleners die je gegevens
              alleen in onze opdracht verwerken.
            </p>
          </Block>
          <Block title="Je rechten">
            <p>
              Je kan je gegevens inkijken, laten verbeteren of wissen, de verwerking laten beperken,
              bezwaar maken en je gegevens opvragen om mee te nemen. Mail ons via <Mail />.
            </p>
            <p>
              Ben je niet tevreden over hoe we met je gegevens omgaan, dan kan je klacht indienen
              bij de{" "}
              <a
                href="https://www.gegevensbeschermingsautoriteit.be"
                target="_blank"
                rel="noreferrer"
                className="site-link font-semibold text-foreground"
              >
                Gegevensbeschermingsautoriteit
              </a>
              .
            </p>
          </Block>
        </div>
      </article>
    </SiteLayout>
  );
}
