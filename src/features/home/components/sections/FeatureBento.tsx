import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  BrandVisual,
  ServiceRequestsVisual,
  SoldOutVisual,
  StockVisual,
} from "../mockups/FeatureVisuals";
import { FilterScreen } from "../mockups/GuestScreens";
import { PhoneFrame } from "../mockups/PhoneFrame";
import { Section, SectionHead } from "../ui/primitives";

function Cell({
  title,
  text,
  visual,
  className,
  visualClass,
}: {
  title: string;
  text: string;
  visual: ReactNode;
  className?: string;
  visualClass?: string;
}) {
  return (
    <article className={cn("flex flex-col rounded-[20px] bg-site-surface p-6 lg:p-8", className)}>
      <h3 className="t-h3">{title}</h3>
      <p className="measure mt-2 text-base text-site-muted">{text}</p>
      <div
        aria-hidden
        className={cn(
          "mt-6 flex flex-1 items-center justify-center overflow-hidden rounded-[14px] bg-[#ebe9e4] p-5",
          visualClass,
        )}
      >
        {visual}
      </div>
    </article>
  );
}

export function FeatureBento() {
  return (
    <Section id="functies" labelledBy="features-title">
      <SectionHead
        id="features-title"
        title="Wat Table ReFit in je zaak overneemt"
        intro="Het systeem toont de kaart, legt allergenen uit en geeft bestellingen door. Je team houdt tijd over voor de gast."
      />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Cell
          className="lg:col-span-7 lg:row-span-2"
          title="Menu in drie talen, met allergenen"
          text="Gasten kiezen Nederlands, Frans of Engels en verbergen zelf gerechten met de allergenen die ze vermijden."
          visualClass="min-h-[360px] items-start pb-0 pt-8"
          visual={
            <PhoneFrame
              label="Allergenenfilter op de gastpagina"
              className="[--phone:0.78] sm:[--phone:0.9]"
            >
              <FilterScreen />
            </PhoneFrame>
          }
        />
        <Cell
          className="lg:col-span-5"
          title="Ober roepen en rekening vragen"
          text="Met één tik vanaf de tafel. Bij de rekening kan de gast al aangeven: contant of kaart."
          visual={<ServiceRequestsVisual />}
        />
        <Cell
          className="lg:col-span-5"
          title="Uitverkocht met één tik"
          text="De keuken zet een gerecht uit. Gasten zien het meteen grijs en kunnen het niet meer bestellen."
          visual={<SoldOutVisual />}
        />
        <Cell
          className="lg:col-span-6"
          title="Voorraad die meetelt"
          text="Koppel ingrediënten aan gerechten. Is er iets op, dan staat het gerecht vanzelf op uitverkocht."
          visual={<StockVisual />}
        />
        <Cell
          className="lg:col-span-6"
          title="Jouw logo en huiskleur"
          text="De gastpagina draagt je eigen logo en kleur. QR-codes per tafel download je als PDF, PNG of SVG."
          visual={<BrandVisual />}
        />
      </div>
    </Section>
  );
}
