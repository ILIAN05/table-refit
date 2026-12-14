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
    header: "TAFEL 04",
    greeting: "Waar heeft u zin in?",
    tabs: ["Populair", "Hoofdgerecht", "Dranken"],
    cta: "Bekijk bestelling",
  },
  FR: {
    header: "TABLE 04",
    greeting: "Envie de quoi ?",
    tabs: ["Populaire", "Plats", "Boissons"],
    cta: "Voir la commande",
  },
  EN: {
    header: "TABLE 04",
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
    title: "Eén scan aan tafel.",
    description:
      "De gast richt de camera op de QR-code van de peper- en zouthouder. Het menu opent meteen in de browser, zonder app of account.",
    detail: "Elke QR-code hoort bij één tafel",
  },
  {
    index: "02",
    shortLabel: "Digitaal menu",
    actor: "02 — HET MENU",
    title: "Het menu in eigen taal.",
    description:
      "Kies op de telefoon een taal en tik op + bij een gerecht. Op de menukaart van uw zaak kunnen gasten ook de 14 EU-allergenen filteren.",
    detail: "NL / FR / EN",
  },
  {
    index: "03",
    shortLabel: "Bestel direct",
    actor: "03 — BESTELLING",
    title: "Met één tik toegevoegd.",
    description:
      "Gasten kiezen een gerecht, voegen een opmerking toe en geven hun bestelling door. Nog iets nodig? Ze kunnen op elk moment bijbestellen.",
    detail: "Meerdere rondes per bezoek mogelijk",
  },
  {
    index: "04",
    shortLabel: "Keukenscherm",
    actor: "04 — DE KEUKEN",
    title: "Meteen in de keuken.",
    description:
      "De bestelling van tafel 04 verschijnt op het juiste scherm in de keuken of aan de bar. Het team ziet de wachttijd en past de status aan.",
    detail: "Nieuw → In bereiding → Klaar",
  },
  {
    index: "05",
    shortLabel: "Gastvrijheid",
    actor: "05 — DE BEDIENING",
    title: "Tijd om te serveren.",
    description:
      "De bediening krijgt een melding zodra het gerecht klaarstaat. Ook een oproep of een vraag om de rekening verschijnt in het zaaloverzicht.",
    detail: "Afrekenen via uw eigen witte kassa",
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
