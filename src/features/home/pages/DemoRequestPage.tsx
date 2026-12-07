import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";
import { ContactForm } from "../contact/ContactForm";
import { Walkthrough } from "../components/demo/Walkthrough";
import { SiteLayout } from "../components/layout/SiteLayout";
import { PageHero } from "../components/ui/PageHero";
import { Arrow, Section, SectionHead, SiteButton } from "../components/ui/primitives";
import { CONTACT_EMAIL, FAIR, isFairUpcoming } from "../site-config";

const DEMO_STEPS = [
  {
    title: "Je vraagt een demo aan",
    text: "Met het formulier onderaan. We nemen contact op om een moment af te spreken.",
  },
  {
    title: "We tonen het prototype in je zaak",
    text: "In Gent en het Waasland komen we langs en laten we zien hoe een bestelling van tafel naar keuken loopt.",
  },
  {
    title: "We kijken je kassasysteem na",
    text: "Voor elke zaak controleren we vooraf of je kassasysteem technisch kan aansluiten.",
  },
  {
    title: "Pas daarna een test",
    text: "Past het, dan spreken we een test in je zaak af, als deel van onze pilot.",
  },
];

const PILOT_POINTS = [
  "Of de koppeling met het kassasysteem betrouwbaar werkt",
  "Hoe gebruiksvriendelijk het is voor gasten en personeel",
  "Hoeveel tijd je team effectief wint bij standaardbestellingen",
  "Welke prijs horecazaken ervoor willen betalen",
];

function DemoSteps() {
  return (
    <ol className="h-full rounded-[20px] bg-site-surface p-6 sm:p-10">
      {DEMO_STEPS.map((s, i) => (
        <li
          key={s.title}
          className="grid grid-cols-[48px_1fr] gap-x-4 border-t border-site-line py-6 first:border-t-0 first:pt-0 last:pb-0"
        >
          <span className="font-display text-[32px] font-medium leading-none tabular-nums text-brand-strong">
            {i + 1}
          </span>
          <div>
            <p className="text-xl font-semibold tracking-[-0.01em]">{s.title}</p>
            <p className="mt-1.5 text-base text-site-muted">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function FairNotice() {
  if (!isFairUpcoming()) return null;
  return (
    <Link
      to="/step-up-fair"
      className="group inline-flex w-fit items-center gap-2 rounded-full bg-brand-soft px-3.5 py-1.5 text-sm font-medium text-brand-strong"
    >
      <span className="site-dot-live h-2 w-2 rounded-full bg-brand" aria-hidden />
      Eerst live zien? Op {FAIR.shortDate} op de {FAIR.name}
      <Arrow className="transition-transform duration-200 group-hover:translate-x-[3px]" />
    </Link>
  );
}

export function DemoRequestPage() {
  return (
    <SiteLayout showClose={false}>
      <PageHero
        notice={<FairNotice />}
        title="Een demo van Table ReFit in je eigen zaak"
        lead="We tonen het prototype bij jou aan tafel: van de QR-code op de houder tot het ticket in de keuken. Daarna kijken we samen of je kassasysteem kan aansluiten."
        actions={
          <>
            <SiteButton to="/demo-aanvragen" hash="formulier" arrow>
              Demo aanvragen
            </SiteButton>
            <SiteButton to="/demo-aanvragen" hash="rondleiding" variant="secondary">
              Bekijk de rondleiding
            </SiteButton>
          </>
        }
        visual={<DemoSteps />}
      />
      <Walkthrough />
      <Section id="pilot" labelledBy="pilot-title">
        <SectionHead
          id="pilot-title"
          title="Daarna: een test in echte horecazaken"
          intro="Na de beurs testen we Table ReFit in de praktijk. Wat we samen meten, bepaalt hoe we het product verder bouwen, wat het kost en hoe we het aanbieden."
        />
        <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILOT_POINTS.map((p, i) => (
            <li key={p} className="border-t-2 border-foreground pb-8 pt-5">
              <span className="t-label tabular-nums text-site-muted">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="mt-3 text-lg font-semibold leading-snug tracking-[-0.01em]">{p}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section id="formulier" tone="surface" labelledBy="form-title">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-4">
            <h2 id="form-title" className="t-h2">
              Vraag een demo aan
            </h2>
            <p className="t-lead mt-5 text-site-muted">
              Vertel ons kort over je zaak. Met je kassasysteem kunnen we vooraf nakijken of het kan
              aansluiten.
            </p>
            <p className="mt-8 text-base text-site-muted">
              Liever mailen?{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="site-link font-semibold text-foreground"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
            {isDemoEnabled() && (
              <p className="mt-3 text-base text-site-muted">
                Of probeer het zelf:{" "}
                <a href="/demo" className="site-link font-semibold text-foreground">
                  open de live demo
                </a>
              </p>
            )}
          </div>
          <div className="rounded-[20px] bg-background p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <ContactForm variant="demo" />
          </div>
        </div>
      </Section>
    </SiteLayout>
  );
}
