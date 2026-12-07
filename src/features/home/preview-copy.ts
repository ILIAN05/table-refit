export type PreviewLang = "NL" | "FR" | "EN";

export const MENU_COPY: Record<
  PreviewLang,
  {
    subtitle: string;
    filterLabel: string;
    filterChip: string;
    dish1: string;
    dish2: string;
    cta: string;
    posHint: string;
  }
> = {
  NL: {
    subtitle: "Tafel 4 · geen app nodig",
    filterLabel: "Allergenen",
    filterChip: "Zonder gluten",
    dish1: "Stoofvlees met frietjes",
    dish2: "Garnaalkroketten",
    cta: "3 items · Bestelling doorgeven",
    posHint: "Afrekenen gebeurt via uw eigen kassa",
  },
  FR: {
    subtitle: "Table 4 · sans application",
    filterLabel: "Allergènes",
    filterChip: "Sans gluten",
    dish1: "Carbonade flamande",
    dish2: "Croquettes aux crevettes",
    cta: "3 articles · Envoyer la commande",
    posHint: "Le paiement reste géré par votre caisse",
  },
  EN: {
    subtitle: "Table 4 · no app needed",
    filterLabel: "Allergens",
    filterChip: "Gluten-free",
    dish1: "Flemish beef stew",
    dish2: "Shrimp croquettes",
    cta: "3 items · Send order",
    posHint: "Payment stays in your own POS register",
  },
};
