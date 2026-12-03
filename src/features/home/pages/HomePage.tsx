import { SiteLayout } from "../components/layout/SiteLayout";
import { AudienceSection } from "../components/sections/AudienceSection";
import { FairTeaser } from "../components/sections/FairTeaser";
import { FeatureBento } from "../components/sections/FeatureBento";
import { GuestSteps } from "../components/sections/GuestSteps";
import { HomeFaq } from "../components/sections/HomeFaq";
import { HomeHero } from "../components/sections/HomeHero";
import { PosSection } from "../components/sections/PosSection";
import { ProductTour } from "../components/sections/ProductTour";

/** What it is, shown big, how it works, what it does, who it is for, where to see it, questions. */
export function HomePage() {
  return (
    <SiteLayout>
      <HomeHero />
      <ProductTour />
      <GuestSteps />
      <FeatureBento />
      <PosSection />
      <AudienceSection />
      <FairTeaser />
      <HomeFaq />
    </SiteLayout>
  );
}
