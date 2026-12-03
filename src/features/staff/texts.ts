const ERRORS: Record<string, string> = {
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  INVALID_TRANSITION: "Deze statuswijziging is niet toegestaan.",
  REASON_REQUIRED: "Geef een reden op.",
  NEEDS_CONFIRMATION: "Deze bestelling moet eerst bevestigd worden.",
  NOT_BOOKED: "Deze bestelling is nog niet ingeboekt.",
  UNDO_EXPIRED: "Ongedaan maken kan alleen binnen 5 minuten. Vraag een manager.",
  UNBOOKED_ORDERS: "Er zijn nog bestellingen die niet in de kassa zijn ingeboekt.",
  ORDERING_PAUSED: "Bestellen is gepauzeerd door de keuken.",
  INVALID_TOKEN: "Deze tafel is niet actief.",
  EMPTY_ORDER: "Voeg eerst iets toe aan de bestelling.",
  TOO_MANY_LINES: "Te veel verschillende gerechten in één bestelling.",
  INVALID_QUANTITY: "Ongeldig aantal voor",
  NOTE_TOO_LONG: "Opmerking is te lang voor",
  ITEM_UNAVAILABLE: "Niet meer beschikbaar:",
  OUT_OF_STOCK: "Onvoldoende voorraad voor",
  ITEM_NOT_FOUND: "Dit gerecht bestaat niet meer.",
  INVALID_OPTION: "Ongeldige keuze voor",
  RESTAURANT_SUSPENDED: "Dit restaurant is tijdelijk gepauzeerd.",
};

export class StaffError extends Error {
  constructor(public code: string, public detail: string | null) {
    super(code);
  }
}

export function staffErrorText(e: unknown) {
  if (e instanceof StaffError) {
    const base = ERRORS[e.code];
    if (!base) return "Er ging iets mis. Probeer opnieuw.";
    const takesDetail = base.endsWith(":") || base.endsWith("voor");
    return takesDetail && e.detail ? `${base} ${e.detail}.` : base;
  }
  return "Er ging iets mis. Probeer opnieuw.";
}

export const STATUS_LABELS = {
  new: "Ontvangen",
  in_preparation: "In bereiding",
  ready: "Klaar",
  served: "Geserveerd",
  cancelled: "Geannuleerd",
} as const;
