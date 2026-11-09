import type { StockReason } from "./types";

const ERRORS: Record<string, string> = {
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  NOT_FOUND: "Niet gevonden. Herlaad de pagina.",
  INVALID_NAME: "Geef een naam op (max. 60 tekens).",
  TEXT_TOO_LONG: "Een tekst is te lang (naam max. 60, opmerking max. 200 tekens).",
  INVALID_UNIT: "Kies een eenheid.",
  INVALID_THRESHOLD: "De drempel voor lage voorraad moet 0 of meer zijn.",
  INVALID_STOCK: "De beginvoorraad moet 0 of meer zijn.",
  ARCHIVED: "Dit voorraaditem is gearchiveerd. Zet het eerst terug actief.",
  IN_USE: "Dit item zit nog in een recept. Haal het eerst uit de recepten.",
  INVALID_RECIPE:
    "Het recept is ongeldig: elk ingrediënt één keer, hoeveelheid tussen 0 en 1000, max. 20 regels.",
  NEGATIVE_STOCK: "De voorraad kan niet onder 0 gaan.",
  INVALID_REQUEST: "Deze wijziging is ongeldig.",
};

export function inventoryErrorText(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  return ERRORS[code] ?? "Er ging iets mis. Probeer opnieuw.";
}

export const REASON_LABEL: Record<StockReason, string> = {
  order: "Bestelling",
  cancellation: "Annulering",
  delivery: "Levering",
  manual_correction: "Correctie",
  pos_sync: "Kassa",
};
