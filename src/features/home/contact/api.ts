import { CONTACT_EMAIL, FORM_ACCESS_KEY } from "../site-config";
import { subjectLabel, type ContactValues } from "./schema";

export type ContactResult = { channel: "form" } | { channel: "mail"; href: string };

export class ContactSendError extends Error {}

const FIELD_LABELS: [keyof ContactValues, string][] = [
  ["name", "Naam"],
  ["business", "Zaak"],
  ["email", "E-mail"],
  ["phone", "Telefoon"],
  ["city", "Gemeente"],
  ["pos", "Kassasysteem"],
  ["message", "Bericht"],
];

function lines(values: ContactValues): string[] {
  return FIELD_LABELS.flatMap(([key, label]) => {
    const value = String(values[key] ?? "").trim();
    return value ? [`${label}: ${value}`] : [];
  });
}

export function mailtoHref(values: ContactValues): string {
  const subject = `${subjectLabel(values.subject)} – ${values.name}`;
  const body = [`Onderwerp: ${subjectLabel(values.subject)}`, ...lines(values)].join("\n");
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * Sends a website form message to the team's inbox through Web3Forms. Without an access key
 * (site-config.ts) it returns a mailto link instead, so a visitor can still send it from their own
 * mail app. A filled honeypot is dropped silently.
 */
export async function sendContactMessage(values: ContactValues): Promise<ContactResult> {
  if (values.website) return { channel: "form" };
  if (!FORM_ACCESS_KEY) return { channel: "mail", href: mailtoHref(values) };

  const extra = Object.fromEntries(
    FIELD_LABELS.map(([key, label]) => [label, String(values[key] ?? "").trim() || "–"]),
  );
  let response: Response;
  try {
    response = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: FORM_ACCESS_KEY,
        subject: `Table ReFit – ${subjectLabel(values.subject)} – ${values.name}`,
        from_name: "Website tablerefit.be",
        replyto: values.email,
        Onderwerp: subjectLabel(values.subject),
        ...extra,
        botcheck: false,
      }),
    });
  } catch {
    throw new ContactSendError("NETWORK");
  }
  const data = (await response.json().catch(() => null)) as { success?: boolean } | null;
  if (!response.ok || !data?.success) throw new ContactSendError("REJECTED");
  return { channel: "form" };
}
