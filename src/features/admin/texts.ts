import type { AccountStatus } from "./api";

export const STATUS_LABEL: Record<AccountStatus, string> = {
  trial: "Proef",
  active: "Actief",
  suspended: "Geschorst",
};

const ERRORS: Record<string, string> = {
  FORBIDDEN: "Alleen het Table ReFit-team kan dit.",
  INVALID_NAME: "Geef een naam op (max. 80 tekens).",
  USER_NOT_FOUND: "Dit account bestaat niet (meer).",
  INVITE_FAILED: "De uitnodiging kon niet verstuurd worden. Controleer het e-mailadres.",
  INVALID_STATUS: "Ongeldige status.",
  NOT_FOUND: "Restaurant niet gevonden. Herlaad de pagina.",
};

/** Dutch text for an error code thrown by an admin RPC or server function. */
export function adminErrorText(e: unknown): string {
  const message = e instanceof Error ? e.message : "";
  if (message.startsWith("Unauthorized")) return "Je sessie is verlopen. Meld je opnieuw aan.";
  return ERRORS[message] ?? "Er ging iets mis. Probeer opnieuw.";
}
