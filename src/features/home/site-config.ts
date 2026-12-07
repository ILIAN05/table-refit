/**
 * Facts the public website repeats. One value, one wording: change them here only.
 * Source: "Table ReFit – Wie we zijn en ons concept" (3 december 2026).
 */
export const SITE_NAME = "Table ReFit";
export const SITE_URL = "https://tablerefit.be";
export const CONTACT_EMAIL = "info@tablerefit.be";
export const TAGLINE = "Slim schikken, vlot bestellen, sterk scoren.";
export const REGION = "Gent en het Waasland";
export const MAIN_ACTION = { label: "Demo aanvragen", to: "/demo-aanvragen" } as const;
export const CREDIT = { label: "slimkracht.be", href: "https://slimkracht.be" } as const;

/**
 * Contact form delivery. Web3Forms sends every form message to the inbox the key was created for
 * (free, 250 messages a month): create a key for info@tablerefit.be at web3forms.com and put it in
 * VITE_WEB3FORMS_ACCESS_KEY or below. The key is public by design (it can only send to that inbox).
 * Without a key the form opens the visitor's mail app with the message filled in.
 */
const WEB3FORMS_ACCESS_KEY = "";
export const FORM_ACCESS_KEY: string =
  (import.meta.env["VITE_WEB3FORMS_ACCESS_KEY"] as string | undefined)?.trim() ||
  WEB3FORMS_ACCESS_KEY;

export const FAIR = {
  name: "STEP UP Fair",
  organiser: "UNIZO",
  organiserNote: "UNIZO (STEP UP, voor ondernemende studenten)",
  venue: "Wintercircus",
  street: "Lammerstraat 13",
  postcode: "9000",
  city: "Gent",
  dateLabel: "maandag 14 december 2026",
  shortDate: "14 december",
  timeLabel: "16.00 tot 20.00 uur",
  startsAt: "2026-12-14T16:00:00+01:00",
  endsAt: "2026-12-14T20:00:00+01:00",
  mapUrl: "https://www.openstreetmap.org/search?query=Wintercircus%20Lammerstraat%20Gent",
} as const;

export function isFairUpcoming(now: number = Date.now()): boolean {
  return now < new Date(FAIR.endsAt).getTime();
}

export type NavItem = { label: string; to: string };

export const NAV: NavItem[] = [
  { label: "Hoe het werkt", to: "/hoe-het-werkt" },
  { label: "Over ons", to: "/over-ons" },
  { label: "STEP UP Fair", to: "/step-up-fair" },
  { label: "Vragen", to: "/veelgestelde-vragen" },
  { label: "Contact", to: "/contact" },
];
