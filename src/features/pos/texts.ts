const ERRORS: Record<string, string> = {
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  NOT_FOUND: "Niet gevonden. Herlaad de pagina.",
  NOT_RETRYABLE: "Deze bestelling staat al in de kassa of wordt niet automatisch verstuurd.",
  INVALID_PROVIDER: "Onbekende kassa.",
  INVALID_CONFIG: "De kassa-instellingen zijn ongeldig.",
  NO_CONNECTION: "Er is geen actieve kassakoppeling.",
};

export function posErrorText(e: unknown) {
  const code = e instanceof Error ? e.message : "";
  if (ERRORS[code]) return ERRORS[code];
  if (code.startsWith("Unauthorized")) return "Je bent niet meer aangemeld. Meld je opnieuw aan.";
  // connector errors are already readable Dutch sentences
  return code && !/^[A-Z_]+$/.test(code) && code !== "UNKNOWN"
    ? code
    : "Er ging iets mis. Probeer opnieuw.";
}

export const ACTION_LABEL: Record<string, string> = {
  push_order: "Bestelling",
  sync_menu: "Menu",
  sync_stock: "Voorraad",
};

export const POS_TEXT = {
  failed: "Niet in de kassa geraakt",
  retrying: "Kassa niet bereikbaar – wordt opnieuw geprobeerd",
  sending: "Wordt naar de kassa gestuurd…",
  retry: "Opnieuw proberen",
};
