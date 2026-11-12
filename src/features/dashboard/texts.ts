const ERRORS: Record<string, string> = {
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  INVALID_NAME: "Geef een naam op (max. 80 tekens).",
  INVALID_LOGO: "Dit logo hoort niet bij dit restaurant.",
  INVALID_HOURS: "De openingsuren zijn ongeldig (max. 4 blokken per dag, niet overlappend).",
  INVALID_KITCHEN_MINUTES: "Waarschuwing 1–120 min, alarm groter dan waarschuwing en max. 240 min.",
  INVALID_LIMITS: "Maxima moeten tussen 1 en 50 liggen.",
  INVALID_SETTINGS: "Sommige instellingen zijn ongeldig.",
  INVALID_TABLE_NUMBER: "Tafelnummer moet tussen 1 en 999 liggen.",
  AREA_TOO_LONG: "Zone mag max. 40 tekens zijn.",
  TABLE_NUMBER_TAKEN: "Dit tafelnummer bestaat al (ook inactieve tafels houden hun nummer).",
  TABLE_HAS_HISTORY: "Deze tafel heeft al bestellingen of bezoeken. Zet ze op inactief.",
  TEXT_TOO_LONG: "Een tekst is te lang (naam max. 60–80, beschrijving max. 500, optie max. 40 tekens).",
  INVALID_STATION: "Kies Keuken of Bar.",
  INVALID_ORDER: "De volgorde is intussen gewijzigd. Herlaad de pagina.",
  CATEGORY_NOT_EMPTY: "Deze categorie bevat nog gerechten. Zet ze op inactief.",
  INVALID_PRICE: "Prijs moet tussen 0,00 en 999,99 liggen.",
  INVALID_IMAGE: "Deze afbeelding hoort niet bij dit restaurant.",
  INVALID_ALLERGEN: "Onbekend allergeen.",
  INVALID_OPTIONS: "De opties zijn ongeldig.",
  TOO_MANY_OPTIONS: "Max. 10 groepen en 20 opties per groep.",
  INVALID_DELTA: "Meerprijs moet tussen -100,00 en 100,00 liggen.",
  ITEM_HAS_ORDERS: "Dit gerecht werd al besteld. Archiveer het in plaats van te verwijderen.",
  NOT_FOUND: "Niet gevonden. Herlaad de pagina.",
  INVALID_COLOR: "Kies een geldige kleur.",
  UPLOAD_FAILED: "Uploaden mislukt. Gebruik een PNG, JPG of WEBP van max. 5 MB.",
};

export class DashboardError extends Error {}

export function dashboardErrorText(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  return ERRORS[code] ?? "Er ging iets mis. Probeer opnieuw.";
}
