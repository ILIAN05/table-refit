import { FairCard, StandSection, WhySection } from "../components/fair/FairSections";
import { SiteLayout } from "../components/layout/SiteLayout";
import { PageHero } from "../components/ui/PageHero";
import { SiteButton } from "../components/ui/primitives";
import { FAIR, isFairUpcoming } from "../site-config";

export function FairPage() {
  const upcoming = isFairUpcoming();
  return (
    <SiteLayout>
      <PageHero
        notice={
          <p className="t-label text-brand-strong">
            {FAIR.organiser} · {FAIR.name} 2026
          </p>
        }
        title={
          upcoming
            ? "Table ReFit live op de STEP UP Fair in Gent"
            : "Table ReFit stond op de STEP UP Fair in Gent"
        }
        lead={
          upcoming
            ? `Op ${FAIR.dateLabel} tonen we ons prototype in het ${FAIR.venue}. Scan zelf een QR-code en zie hoe een bestelling van tafel naar keuken loopt.`
            : `Op ${FAIR.dateLabel} toonden we ons prototype in het ${FAIR.venue}. Nu testen we Table ReFit in echte horecazaken.`
        }
        actions={
          upcoming ? (
            <>
              <SiteButton href={FAIR.mapUrl} arrow>
                Route naar het Wintercircus
              </SiteButton>
              <SiteButton href="/step-up-fair.ics" variant="secondary">
                Zet het in je agenda
              </SiteButton>
            </>
          ) : (
            <>
              <SiteButton to="/demo-aanvragen" arrow>
                Demo aanvragen
              </SiteButton>
              <SiteButton to="/hoe-het-werkt" variant="secondary">
                Bekijk hoe het werkt
              </SiteButton>
            </>
          )
        }
        visual={<FairCard />}
      />
      <StandSection upcoming={upcoming} />
      <WhySection />
    </SiteLayout>
  );
}
