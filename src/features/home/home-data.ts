export type HomePreviewLang = "NL" | "FR" | "EN";
export type OrderQuantities = Readonly<Record<string, number>>;

export const MAX_PREVIEW_QUANTITY = 9;

export type DishIconKey = "stew" | "croquettes" | "lemonade";

export type PreviewDish = {
  id: string;
  icon: DishIconKey;
  price: number;
  allergens: readonly ("gluten" | "lactose" | "crustaceans")[];
  names: Record<HomePreviewLang, string>;
  subtitles: Record<HomePreviewLang, string>;
};

export const CONTACT_EMAIL = "info@tablerefit.be";

export const PREVIEW_DISHES: readonly PreviewDish[] = [
  {
    id: "stew",
    icon: "stew",
    price: 21.5,
    allergens: ["gluten"],
    names: {
      NL: "Stoofvlees & friet",
      FR: "Carbonade flamande",
      EN: "Flemish beef stew",
    },
    subtitles: {
      NL: "Huisbereid · Gluten",
      FR: "Fait maison · Gluten",
      EN: "House recipe · Gluten",
    },
  },
  {
    id: "croquettes",
    icon: "croquettes",
    price: 16.0,
    allergens: ["gluten", "lactose", "crustaceans"],
    names: {
      NL: "Garnaalkroketten",
      FR: "Croquettes crevettes",
      EN: "Shrimp croquettes",
    },
    subtitles: {
      NL: "2 stuks · Schaaldieren",
      FR: "2 pièces · Crustacés",
      EN: "2 pieces · Crustaceans",
    },
  },
  {
    id: "lemonade",
    icon: "lemonade",
    price: 4.5,
    allergens: [],
    names: {
      NL: "Huislimonade",
      FR: "Limonade maison",
      EN: "House lemonade",
    },
    subtitles: {
      NL: "Citroen & munt · Vrij",
      FR: "Citron & menthe",
      EN: "Lemon & mint",
    },
  },
] as const;

export const HERO_PHONE_COPY: Record<
  HomePreviewLang,
  {
    header: string;
    greeting: string;
    tabs: readonly [string, string, string];
    cta: string;
  }
> = {
  NL: {
    header: "BRASSERIE · TAFEL 04",
    greeting: "Waar heeft u zin in?",
    tabs: ["Populair", "Hoofdgerecht", "Dranken"],
    cta: "Bekijk bestelling",
  },
  FR: {
    header: "BRASSERIE · TABLE 04",
    greeting: "Que souhaitez-vous ?",
    tabs: ["Populaire", "Plats", "Boissons"],
    cta: "Voir la commande",
  },
  EN: {
    header: "BRASSERIE · TABLE 04",
    greeting: "What would you like?",
    tabs: ["Popular", "Mains", "Drinks"],
    cta: "View order",
  },
};

export type WorkflowStep = {
  index: string;
  shortLabel: string;
  actor: string;
  title: string;
  description: string;
  detail: string;
};

export const WORKFLOW_STEPS: readonly WorkflowStep[] = [
  {
    index: "01",
    shortLabel: "Scan QR-code",
    actor: "01 — AAN TAFEL",
    title: "De gast scant de tafelhouder.",
    description:
      "Op elke tafel staat de peper- en zouthouder met een vaste QR-code. Eén scan met de eigen smartphone volstaat — zonder app of registratie.",
    detail: "Direct geopend in NL, FR of EN",
  },
  {
    index: "02",
    shortLabel: "Digitaal menu",
    actor: "02 — HET MENU",
    title: "Rustig kiezen in eigen taal.",
    description:
      "Gasten bladeren door uw actuele menukaart, filteren op de 14 EU-allergenen en zien meteen welke gerechten beschikbaar zijn.",
    detail: "14 EU-allergenen · Live beschikbaarheid",
  },
  {
    index: "03",
    shortLabel: "Bestel direct",
    actor: "03 — BESTELLING",
    title: "Bestellen op eigen tempo.",
    description:
      "Gasten geven nieuwe rondes door wanneer het hen past, met eventuele opmerkingen of opties per gerecht.",
    detail: "Meerdere rondes per bezoek mogelijk",
  },
  {
    index: "04",
    shortLabel: "Keukenscherm",
    actor: "04 — DE KEUKEN",
    title: "Rechtstreeks op het juiste station.",
    description:
      "Bestellingen verschijnen live op het keukenscherm per station (keuken of bar) met duidelijke wachttijden en statusopvolging.",
    detail: "Nieuw → In bereiding → Klaar",
  },
  {
    index: "05",
    shortLabel: "Gastvrijheid",
    actor: "05 — DE BEDIENING",
    title: "Meer tijd voor persoonlijke service.",
    description:
      "Uw team ziet op het zaaloverzicht wanneer een bestelling klaarstaat of een tafel de ober of rekening vraagt. Afrekenen blijft via uw eigen kassa.",
    detail: "Geen betalingen in de app · Eigen witte kassa",
  },
] as const;

export const WORKFLOW_PILLARS = [
  {
    tag: "01 — DE GAST",
    title: "Scan & bestel.",
    text: "De gast opent het meertalige menu via de QR-code op tafel, filtert allergenen en plaatst bestellingen zonder app.",
    meta: "NL / FR / EN · 14 allergenen",
  },
  {
    tag: "02 — DE KEUKEN",
    title: "Ontvang & bereid.",
    text: "Elke ronde verschijnt live op het keukenscherm met timers, opmerkingen en een duidelijk overzicht per station.",
    meta: "Keuken & bar · Realtime bonnen",
  },
  {
    tag: "03 — DE BEDIENING",
    title: "Serveer & verbind.",
    text: "Minder loopwerk om bestellingen te noteren betekent meer aandacht aan tafel. Afrekenen gebeurt vertrouwd via uw eigen kassa.",
    meta: "Zaaloverzicht · Eigen kassa",
  },
] as const;

export type SimStage = "draft" | "new" | "in_preparation" | "ready";

export const SIM_STAGE_LABELS: Record<
  SimStage,
  { guest: string; kitchen: string; nextAction: string }
> = {
  draft: {
    guest: "Kies gerechten en geef een voorbeeldbestelling door",
    kitchen: "Wacht op bestelling",
    nextAction: "",
  },
  new: {
    guest: "Ontvangen door de keuken",
    kitchen: "Nieuw",
    nextAction: "Start bereiding",
  },
  in_preparation: {
    guest: "In bereiding in de keuken",
    kitchen: "In bereiding",
    nextAction: "Markeer als klaar",
  },
  ready: {
    guest: "Klaar om te serveren door de bediening",
    kitchen: "Klaar",
    nextAction: "Opnieuw testen",
  },
};

export function formatEuro(amount: number): string {
  return `€ ${amount.toFixed(2).replace(".", ",")}`;
}
