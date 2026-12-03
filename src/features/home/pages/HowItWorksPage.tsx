import { FLOOR_ITEMS, GUEST_ITEMS, KITCHEN_ITEMS, OWNER_ITEMS } from "../content/how";
import { ComparisonSection, PartsSection } from "../components/how/HowTables";
import { HolderSection, SafetySection } from "../components/how/HolderAndSafety";
import { RoleSection } from "../components/how/RoleSection";
import { SiteLayout } from "../components/layout/SiteLayout";
import { AppWindow } from "../components/mockups/AppWindow";
import { DashboardMenu } from "../components/mockups/DashboardMenu";
import { FloorOverview } from "../components/mockups/FloorOverview";
import { MenuScreen, StatusScreen } from "../components/mockups/GuestScreens";
import { KitchenBoard, KitchenTicket } from "../components/mockups/KitchenBoard";
import { PhoneFrame } from "../components/mockups/PhoneFrame";
import { KITCHEN_COLUMNS } from "../components/mockups/demo-data";
import { PageHero } from "../components/ui/PageHero";
import { SiteButton } from "../components/ui/primitives";
import { MAIN_ACTION } from "../site-config";

function HeroVisual() {
  const ticket = KITCHEN_COLUMNS[1]!.tickets[0]!;
  return (
    <div
      aria-hidden
      className="relative flex h-full min-h-[480px] items-start justify-center overflow-hidden rounded-[20px] bg-site-surface pt-10 sm:min-h-[600px] lg:justify-end lg:pr-[10%]"
    >
      <PhoneFrame
        label="Gastpagina met de status van de bestelling"
        className="[--phone:0.8] sm:[--phone:0.92]"
      >
        <StatusScreen status="In bereiding" />
      </PhoneFrame>
      <KitchenTicket
        ticket={ticket}
        className="absolute bottom-6 left-6 hidden w-[272px] ring-1 ring-site-line lg:block"
      />
    </div>
  );
}

const WINDOW = "h-[520px] lg:h-[560px]";

export function HowItWorksPage() {
  return (
    <SiteLayout>
      <PageHero
        title="Zo werkt Table ReFit in je zaak"
        lead="De gast scant de QR-code op de houder, bestelt zelf en volgt de status op de gsm. Keuken en zaal zien de bestelling meteen, gekoppeld aan het juiste tafelnummer."
        actions={
          <>
            <SiteButton to={MAIN_ACTION.to} arrow>
              {MAIN_ACTION.label}
            </SiteButton>
            <SiteButton to="/hoe-het-werkt" hash="gast" variant="secondary">
              Bekijk elk scherm
            </SiteButton>
          </>
        }
        visual={<HeroVisual />}
      />
      <PartsSection />
      <HolderSection />
      <RoleSection
        id="gast"
        tone="surface"
        wide={false}
        title="Voor de gast: bestellen zonder app"
        intro="Een eenvoudige pagina per tafel, groot genoeg om met één hand te bedienen. Wie liever bij de ober bestelt, kan dat altijd."
        items={GUEST_ITEMS}
        visual={
          <div aria-hidden className="flex justify-center rounded-[20px] bg-background py-10">
            <PhoneFrame label="Menu op de gastpagina" className="[--phone:0.78] sm:[--phone:0.85]">
              <MenuScreen cartCount={2} />
            </PhoneFrame>
          </div>
        }
      />
      <RoleSection
        id="keuken"
        title="Voor de keuken: elke bestelling per tafel"
        intro="Een tablet in de keuken toont alle tickets op volgorde. Wat te lang wacht, valt op."
        items={KITCHEN_ITEMS}
        visual={
          <AppWindow url="tablerefit.be/kitchen" label="Keukenscherm" className={WINDOW}>
            <KitchenBoard />
          </AppWindow>
        }
      />
      <RoleSection
        id="zaal"
        tone="surface"
        title="Voor de zaal: zien wie wacht"
        intro="Op de gsm van je obers staan de tafels die iemand nodig hebben bovenaan."
        items={FLOOR_ITEMS}
        visual={
          <AppWindow
            url="tablerefit.be/staff"
            label="Zaaloverzicht"
            className="h-[640px] sm:h-[540px] lg:h-[440px]"
          >
            <FloorOverview />
          </AppWindow>
        }
      />
      <RoleSection
        id="beheer"
        title="Voor de zaakvoerder: alles zelf beheren"
        intro="In je eigen dashboard pas je menu, tafels, personeel en openingsuren aan, wanneer je wil."
        items={OWNER_ITEMS}
        visual={
          <AppWindow
            url="tablerefit.be/dashboard/menu"
            label="Dashboard met de menubeheerder"
            className={WINDOW}
          >
            <DashboardMenu />
          </AppWindow>
        }
      />
      <SafetySection />
      <ComparisonSection />
    </SiteLayout>
  );
}
