import { POS_POINTS } from "../../content/how";
import { FlowDiagram } from "../mockups/FlowDiagram";
import { ArrowLink, Section, SectionHead } from "../ui/primitives";

export function PosSection() {
  return (
    <Section id="kassa" labelledBy="pos-title">
      <SectionHead
        id="pos-title"
        title="Afrekenen blijft bij je eigen kassa"
        intro="Table ReFit verwerkt geen betalingen. Elke bestelling gaat per tafel naar je bestaande kassasysteem, dus het kasticket komt uit je eigen kassa."
      />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <ul className="divide-y divide-site-line border-y border-site-line">
            {POS_POINTS.map((p) => (
              <li key={p.title} className="py-5">
                <h3 className="text-lg font-semibold tracking-[-0.01em]">{p.title}</h3>
                <p className="mt-1.5 text-base text-site-muted">{p.text}</p>
              </li>
            ))}
          </ul>
          <ArrowLink to="/hoe-het-werkt" hash="kassa" className="mt-6">
            Lees hoe de kassakoppeling werkt
          </ArrowLink>
        </div>
        <div className="lg:col-span-7">
          <FlowDiagram />
        </div>
      </div>
    </Section>
  );
}
