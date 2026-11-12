const ERRORS: Record<string, string> = {
  INVALID_TRANSITION: "Deze statuswijziging is niet toegestaan.",
  REASON_REQUIRED: "Geef een reden op om te annuleren.",
  NEEDS_CONFIRMATION: "Deze bestelling moet eerst door een ober bevestigd worden.",
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  NOT_FOUND: "Bestelling niet gevonden.",
};

export function kitchenErrorText(code: string) {
  return ERRORS[code] ?? "Er ging iets mis. Probeer opnieuw.";
}

export const STATUS_LABELS = {
  new: "Nieuw",
  in_preparation: "In bereiding",
  ready: "Klaar",
  served: "Geserveerd",
  cancelled: "Geannuleerd",
} as const;

export const NEXT_LABELS = {
  new: "Start bereiding",
  in_preparation: "Klaar",
  ready: "Geserveerd",
} as const;

export const STEP_HINTS = {
  new: "Nog niet gestart",
  in_preparation: "Wordt klaargemaakt",
  ready: "Klaar om te serveren",
} as const;
