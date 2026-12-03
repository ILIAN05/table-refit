import {
  GivingSection,
  NameSection,
  ProblemSection,
  TeamGrid,
  ValuesSection,
} from "../components/about/AboutSections";
import { SiteLayout } from "../components/layout/SiteLayout";
import { PageHero } from "../components/ui/PageHero";
import { SiteButton } from "../components/ui/primitives";
import { MAIN_ACTION, TAGLINE } from "../site-config";

export function AboutPage() {
  return (
    <SiteLayout>
      <PageHero
        title="Vier studenten die de horecatafel slimmer inrichten"
        lead={
          <>
            <p>
              Table ReFit is een project van vier studenten binnen het vak KMO-Management. We bouwen
              een tafelhouder met QR-code en een bestelsysteem voor onafhankelijke horecazaken in
              Gent en het Waasland.
            </p>
            <p className="mt-4 font-semibold text-foreground">{TAGLINE}</p>
          </>
        }
        actions={
          <>
            <SiteButton to={MAIN_ACTION.to} arrow>
              {MAIN_ACTION.label}
            </SiteButton>
            <SiteButton to="/contact" variant="secondary">
              Neem contact op
            </SiteButton>
          </>
        }
        visual={<TeamGrid />}
      />
      <NameSection />
      <ValuesSection />
      <GivingSection />
      <ProblemSection />
    </SiteLayout>
  );
}
