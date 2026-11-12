/**
 * The published address of the app. QR codes, invite mails and password mails always point here,
 * never at a preview. VITE_PUBLIC_APP_URL overrides it (e.g. once we have our own domain).
 */
const PUBLISHED_APP_URL = "https://table-refit-starter.lovable.app";

export const PUBLIC_APP_URL: string =
  (import.meta.env["VITE_PUBLIC_APP_URL"] as string | undefined)?.trim().replace(/\/+$/, "") || PUBLISHED_APP_URL;
