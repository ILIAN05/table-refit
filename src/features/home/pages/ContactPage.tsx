import type { ReactNode } from "react";
import { faqsById } from "../content/faq";
import { ContactForm } from "../contact/ContactForm";
import type { Subject } from "../contact/schema";
import { SiteLayout } from "../components/layout/SiteLayout";
import { FaqList } from "../components/ui/FaqList";
import { ArrowLink, Section, SectionHead } from "../components/ui/primitives";
import { CONTACT_EMAIL, FAIR, REGION, isFairUpcoming } from "../site-config";

function InfoRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <div className="border-t border-site-line py-5">
      <dt className="t-label text-site-muted">{term}</dt>
      <dd className="mt-1.5 text-lg">{children}</dd>
    </div>
  );
}

export function ContactPage({ subject }: { subject?: Subject | undefined }) {
  return (
    <SiteLayout showClose={false}>
      <section aria-labelledby="page-title" className="bg-background">
        <div className="site-wrap grid grid-cols-1 gap-12 pb-20 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-6 lg:pb-28 lg:pt-20">
          <div className="lg:col-span-4">
            <h1 id="page-title" className="t-h1">
              Contact met Table ReFit
            </h1>
            <p className="t-lead mt-6 text-site-muted">
              Een vraag over Table ReFit, de pilot of je kassasysteem? Stuur ons een bericht. We
              antwoorden per e-mail.
            </p>
            <dl className="mt-10 border-b border-site-line">
              <InfoRow term="E-mail">
                <a href={`mailto:${CONTACT_EMAIL}`} className="site-link font-semibold">
                  {CONTACT_EMAIL}
                </a>
              </InfoRow>
              <InfoRow term="Regio">{REGION}</InfoRow>
              {isFairUpcoming() && (
                <InfoRow term="Live te zien">
                  <span className="block">
                    {FAIR.name}, {FAIR.shortDate}
                  </span>
                  <span className="block text-base text-site-muted">
                    {FAIR.venue}, {FAIR.city} · {FAIR.timeLabel}
                  </span>
                </InfoRow>
              )}
            </dl>
          </div>
          <div className="rounded-[20px] bg-site-surface p-6 sm:p-10 lg:col-span-7 lg:col-start-6">
            <ContactForm key={subject ?? "vraag"} variant="contact" initialSubject={subject} />
          </div>
        </div>
      </section>
      <Section id="snelle-antwoorden" tone="surface" labelledBy="quick-title">
        <SectionHead
          id="quick-title"
          title="Misschien staat je antwoord hier al"
          aside={<ArrowLink to="/veelgestelde-vragen">Alle vragen en antwoorden</ArrowLink>}
        />
        <FaqList items={faqsById(["betalen", "kassa", "prijs", "pilot"])} />
      </Section>
    </SiteLayout>
  );
}
