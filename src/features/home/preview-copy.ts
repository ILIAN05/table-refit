export type PreviewLang = "NL" | "FR" | "EN";

export const MENU_COPY: Record<
  PreviewLang,
  {
    table: string;
    dish1: string;
    dish2: string;
    cta: string;
    allergen1: string;
    allergen2: string;
    hint: string;
  }
> = {
  NL: {
    table: "Tafel 4",
    dish1: "Stoofvlees & friet",
    dish2: "Garnaalkroketten",
    cta: "Bestelling doorgeven",
    allergen1: "Zonder gluten",
    allergen2: "Zonder lactose",
    hint: "Interactief voorbeeld · wissel tussen NL, FR en EN",
  },
  FR: {
    table: "Table 4",
    dish1: "Carbonade flamande",
    dish2: "Croquettes crevettes",
    cta: "Envoyer la commande",
    allergen1: "Sans gluten",
    allergen2: "Sans lactose",
    hint: "Aperçu interactif · choisissez NL, FR ou EN",
  },
  EN: {
    table: "Table 4",
    dish1: "Flemish beef stew",
    dish2: "Shrimp croquettes",
    cta: "Send order",
    allergen1: "Gluten-free",
    allergen2: "Lactose-free",
    hint: "Interactive preview · switch between NL, FR and EN",
  },
};
