import {
  Bell,
  Camera,
  Check,
  ChefHat,
  QrCode,
  Scan,
  ArrowRight,
  Clock3,
  Utensils,
} from "lucide-react";
import { MenuPhone, PhoneBar } from "./HeroProductStage";
import { TableHolderIllustration, qrPath } from "./TableHolderIllustration";
import { DishIcon } from "./DishIcons";
import { formatEuro, type OrderQuantities, type PreviewDish } from "../home-data";

function ScanVisual({ advance }: { advance: () => void }) {
  return (
    <>
      <TableHolderIllustration className="home-story-holder" />
      <div className="home-phone home-camera">
        <div className="home-screen">
          <PhoneBar />
          <Camera className="home-camera-icon" aria-hidden />
          <div className="home-scan-target">
            <Scan strokeWidth={0.65} aria-hidden />
            <svg viewBox="-3 -3 31 31" aria-hidden>
              <path d={qrPath} />
            </svg>
          </div>
          <button onClick={advance}>
            <QrCode /> Open menu <ArrowRight />
          </button>
        </div>
      </div>
    </>
  );
}

function DishVisual({ advance, dish }: { advance: () => void; dish: PreviewDish }) {
  return (
    <div className="home-phone home-dish">
      <div className="home-screen">
        <PhoneBar />
        <p className="home-table-id">TAFEL 04</p>
        <DishIcon kind={dish.icon} className="home-dish-art" />
        <p>{dish.names.NL}</p>
        <div>{dish.subtitles.NL}</div>
        <div className="home-added">
          <Check /> 1× toegevoegd <strong>{formatEuro(dish.price)}</strong>
        </div>
        <button onClick={advance}>
          Naar de keuken <ArrowRight />
        </button>
      </div>
    </div>
  );
}

function OrderDisplay({ service, dish }: { service: boolean; dish: PreviewDish }) {
  const station = dish.id === "lemonade" ? "Bar" : "Keuken";
  const Icon = service ? Bell : ChefHat;
  return (
    <div className="home-tablet">
      <div className="home-dashboard">
        <div className="home-dashboard-title">
          <Icon /> {service ? "Zaaloverzicht" : station}
          <span>● &nbsp; Live</span>
        </div>
        <div className="home-dashboard-row home-incoming">
          <div>
            <strong>Tafel 04</strong>
            <span>{service ? "Klaar om te serveren" : "Nieuwe bestelling"}</span>
          </div>
          <p>
            <DishIcon kind={dish.icon} className="home-mini" />
            1× {dish.names.NL}
          </p>
          <small>
            {service ? <Utensils /> : <Clock3 />}
            {service ? "Afhalen · " + station : "Ronde 1 · Zojuist ontvangen"}
          </small>
        </div>
        <div className="home-dashboard-row">
          <div>
            <strong>Tafel 08</strong>
            <span>{service ? "Oproep" : "In bereiding"}</span>
          </div>
          <p>
            {service
              ? "Vraagt de rekening"
              : station === "Bar"
                ? "2× Huislimonade"
                : "2× Garnaalkroketten"}
          </p>
        </div>
      </div>
    </div>
  );
}

export function WorkflowVisual({
  step,
  dish,
  onSelect,
  advance,
  onViewOrder,
}: {
  step: string;
  dish: PreviewDish;
  onSelect: (dish: PreviewDish) => void;
  advance: () => void;
  onViewOrder: (items: OrderQuantities) => void;
}) {
  return (
    <div className="home-visual">
      {step === "01" && <ScanVisual advance={advance} />}
      {step === "02" && <MenuPhone onSelect={onSelect} onViewOrder={onViewOrder} />}
      {step === "03" && <DishVisual dish={dish} advance={advance} />}
      {(step === "04" || step === "05") && <OrderDisplay dish={dish} service={step === "05"} />}
    </div>
  );
}
