import { Fragment, useState } from "react";
import { isDemoEnabled } from "@/lib/demo";
import { BentoSection } from "./components/BentoSection";
import { HeroSection } from "./components/HeroSection";
import { HomeFooter } from "./components/HomeFooter";
import { HomeHeader } from "./components/HomeHeader";
import { InteractiveSimulationSection } from "./components/InteractiveSimulationSection";
import { PlatformAccessSection } from "./components/PlatformAccessSection";
import { WorkflowDarkSection } from "./components/WorkflowDarkSection";
import type { OrderQuantities } from "./home-data";

export function HomePage() {
  const demo = isDemoEnabled();
  const [session, setSession] = useState(0);
  const [previewOrder, setPreviewOrder] = useState<{
    quantities: OrderQuantities;
    revision: number;
  }>();

  const viewPreviewOrder = (quantities: OrderQuantities) => {
    setPreviewOrder((previous) => ({
      quantities,
      revision: (previous?.revision ?? 0) + 1,
    }));
  };

  return (
    <div className="home-page flex min-h-screen flex-col overflow-x-clip">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--home-ink)] focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-white"
      >
        Ga naar hoofdinhoud
      </a>

      <HomeHeader demo={demo} />

      <main id="main-content" className="flex-1">
        <Fragment key={"visitor-" + session}>
          <HeroSection onViewOrder={viewPreviewOrder} />
          <BentoSection />
          <WorkflowDarkSection onViewOrder={viewPreviewOrder} demo={demo} />
        </Fragment>
        <InteractiveSimulationSection
          key={previewOrder?.revision ?? 0}
          onReset={() => {
            setPreviewOrder(undefined);
            setSession((value) => value + 1);
          }}
          demo={demo}
          initialQuantities={previewOrder?.quantities}
        />
        <PlatformAccessSection demo={demo} />
      </main>

      <HomeFooter demo={demo} />
    </div>
  );
}
