import { useState } from "react";
import { ArrowRight, BatteryFull, Check, ChefHat, Plus, Signal, Wifi } from "lucide-react";
import {
  formatEuro,
  HERO_PHONE_COPY,
  MAX_PREVIEW_QUANTITY,
  PREVIEW_DISHES,
  type HomePreviewLang,
  type OrderQuantities,
  type PreviewDish,
} from "../home-data";
import { DishIcon } from "./DishIcons";
import { TableHolderIllustration } from "./TableHolderIllustration";

const LANGS: readonly HomePreviewLang[] = ["NL", "FR", "EN"];

export function PhoneBar() {
  return (
    <div className="home-phone-bar" aria-hidden>
      <span>19:42</span>
      <i />
      <Signal />
      <Wifi />
      <BatteryFull />
    </div>
  );
}

type OrderAction = (quantities: OrderQuantities) => void;

export function MenuPhone({
  onViewOrder,
  onAdded,
  onSelect,
}: {
  onViewOrder: OrderAction;
  onAdded?: (name: string) => void;
  onSelect?: (dish: PreviewDish) => void;
}) {
  const [lang, setLang] = useState<HomePreviewLang>("NL");
  const [category, setCategory] = useState(0);
  const [counts, setCounts] = useState<OrderQuantities>(onSelect ? {} : { stew: 1 });

  const copy = HERO_PHONE_COPY[lang];
  const totalItems = Object.values(counts).reduce((sum, qty) => sum + qty, 0);
  const totalAmount = PREVIEW_DISHES.reduce(
    (sum, dish) => sum + (counts[dish.id] ?? 0) * dish.price,
    0,
  );

  const addDish = (dishId: string, name: string) => {
    setCounts((prev) => ({
      ...prev,
      [dishId]: Math.min((prev[dishId] ?? 0) + 1, MAX_PREVIEW_QUANTITY),
    }));
    onAdded?.(name);
  };

  return (
    <div className="home-phone home-phone-tilt">
      <div className="home-screen" lang={lang.toLowerCase()}>
        <PhoneBar />
        <div className="home-phone-table">
          {copy.header}
          <div role="group" aria-label="Voorbeeldtaal menukaart">
            {LANGS.map((code) => (
              <button
                type="button"
                key={code}
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
              >
                {code}
              </button>
            ))}
          </div>
        </div>
        <p>{copy.greeting}</p>
        <div className="home-categories">
          {copy.tabs.map((tab, i) => (
            <button
              type="button"
              key={tab}
              onClick={() => setCategory(i)}
              aria-pressed={category === i}
            >
              {tab}
            </button>
          ))}
        </div>
        <ul>
          {PREVIEW_DISHES.filter(
            (dish) => category === 0 || dish.id === (category === 1 ? "stew" : "lemonade"),
          ).map((dish) => {
            const name = dish.names[lang];
            const qty = counts[dish.id] ?? 0;
            return (
              <li key={dish.id}>
                <DishIcon kind={dish.icon} className="home-thumbnail" />
                <div>
                  <strong>{name}</strong>
                  {formatEuro(dish.price)}
                </div>
                <button
                  type="button"
                  disabled={qty >= MAX_PREVIEW_QUANTITY}
                  onClick={() => (onSelect ? onSelect(dish) : addDish(dish.id, name))}
                  aria-label={name + " toevoegen aan voorbeeld"}
                >
                  {qty > 0 ? qty : <Plus aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
        {onSelect ? (
          <p className="home-menu-hint">
            {
              {
                NL: "Kies een gerecht met +",
                FR: "Ajoutez un plat avec +",
                EN: "Add a dish with +",
              }[lang]
            }
          </p>
        ) : (
          <a href="#simulatie" onClick={() => onViewOrder(counts)}>
            {copy.cta} · {totalItems}
            <span>{formatEuro(totalAmount)}</span>
            <ArrowRight aria-hidden />
          </a>
        )}
      </div>
    </div>
  );
}

export function HeroProductStage({ onViewOrder }: { onViewOrder: OrderAction }) {
  const [notice, setNotice] = useState({ dish: "", revision: 0 });
  const lastAdded = notice.dish;
  return (
    <div className="home-stage-surface">
      <MenuPhone
        onViewOrder={onViewOrder}
        onAdded={(dish) => setNotice((prev) => ({ dish, revision: prev.revision + 1 }))}
      />
      <div className="home-notice" aria-live="polite">
        <span key={notice.revision} className="home-ticket-enter">
          {lastAdded ? <Check /> : <ChefHat />}
        </span>
        <div>
          <strong>{lastAdded || "Nieuwe bestelling"}</strong>
          Tafel 04 · {lastAdded ? "Toegevoegd" : "Naar de keuken"}
        </div>
        <i aria-hidden />
      </div>
      <TableHolderIllustration className="home-wood" />
    </div>
  );
}
