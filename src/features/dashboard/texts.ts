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
  UPLOAD_FAILED: "Uploaden mislukt. Gebruik een PNG, JPG of WEBP van max. 5 MB.",
};

export class DashboardError extends Error {}

export function dashboardErrorText(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  return ERRORS[code] ?? "Er ging iets mis. Probeer opnieuw.";
}
