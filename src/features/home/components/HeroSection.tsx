import { ArrowDown, ArrowRight, ChefHat, Languages, ScanLine } from "lucide-react";
import type { OrderQuantities } from "../home-data";
import { HeroProductStage } from "./HeroProductStage";

const FEATURES = [
  [ScanLine, "Scan aan tafel", "Eén QR-code per tafel"],
  [Languages, "Menu in drie talen", "Nederlands, Frans en Engels"],
  [ChefHat, "Direct naar de keuken", "Elke bestelling meteen in beeld"],
] as const;

export function HeroSection({
  onViewOrder,
}: {
  onViewOrder: (quantities: OrderQuantities) => void;
}) {
  return (
    <section aria-labelledby="home-title">
      <div className="home-studio">
        <div className="home-hero">
          <div className="home-intro">
            <p className="home-eyebrow">
              <span />
              TableRefit voor de horeca
            </p>
            <h1 id="home-title">
              Bestellen aan
              <br />
              tafel via QR.
              <br />
              <span>Zonder app.</span>
            </h1>
            <p className="home-lead">
              Uw gasten scannen de QR-code op de peper- en zouthouder en bestellen met hun
              smartphone. De bestelling gaat meteen naar de keuken.
            </p>
            <div className="home-actions">
              <a href="#simulatie" className="home-btn-primary">
                Probeer het zelf <ArrowRight size={17} aria-hidden />
              </a>
              <a href="#hoe-het-werkt" className="home-btn-secondary">
                Zo werkt het <ArrowDown size={16} aria-hidden />
              </a>
            </div>
          </div>
          <HeroProductStage onViewOrder={onViewOrder} />
        </div>
      </div>
      <ul className="home-benefits">
        {FEATURES.map(([Icon, title, caption]) => (
          <li key={title}>
            <Icon size={28} strokeWidth={1.5} aria-hidden />
            <div>
              <strong>{title}</strong>
              <p>{caption}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
