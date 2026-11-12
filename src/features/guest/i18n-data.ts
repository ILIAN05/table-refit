import type { Lang } from "./types";

export const ALLERGENS = [
  "gluten", "crustaceans", "eggs", "fish", "peanuts", "soybeans", "milk",
  "nuts", "celery", "mustard", "sesame", "sulphites", "lupin", "molluscs",
] as const;

const ALLERGEN_NAMES: Record<Lang, Record<string, string>> = {
  nl: { gluten: "Gluten", crustaceans: "Schaaldieren", eggs: "Eieren", fish: "Vis", peanuts: "Pinda's", soybeans: "Soja", milk: "Melk", nuts: "Noten", celery: "Selder", mustard: "Mosterd", sesame: "Sesam", sulphites: "Sulfieten", lupin: "Lupine", molluscs: "Weekdieren" },
  fr: { gluten: "Gluten", crustaceans: "Crustacés", eggs: "Œufs", fish: "Poisson", peanuts: "Arachides", soybeans: "Soja", milk: "Lait", nuts: "Fruits à coque", celery: "Céleri", mustard: "Moutarde", sesame: "Sésame", sulphites: "Sulfites", lupin: "Lupin", molluscs: "Mollusques" },
  en: { gluten: "Gluten", crustaceans: "Crustaceans", eggs: "Eggs", fish: "Fish", peanuts: "Peanuts", soybeans: "Soy", milk: "Milk", nuts: "Nuts", celery: "Celery", mustard: "Mustard", sesame: "Sesame", sulphites: "Sulphites", lupin: "Lupin", molluscs: "Molluscs" },
};

export function allergenName(code: string, lang: Lang): string {
  return ALLERGEN_NAMES[lang][code] ?? code;
}

const ERRORS: Record<Lang, Record<string, string>> = {
  nl: {
    INVALID_TOKEN: "Deze tafel is niet (meer) actief. Vraag het personeel om hulp.",
    ORDERING_PAUSED: "Bestellen is even gepauzeerd. Probeer het straks opnieuw.",
    RESTAURANT_CLOSED: "Het restaurant is nu gesloten.",
    RESTAURANT_SUSPENDED: "Bestellen via QR is tijdelijk niet beschikbaar. Bestel bij het personeel.",
    RATE_LIMITED: "Je hebt net al een paar keer besteld. Wacht even en probeer opnieuw.",
    EMPTY_ORDER: "Je mandje is leeg.",
    TOO_MANY_LINES: "Je bestelling heeft te veel regels. Splits ze op in twee bestellingen.",
    INVALID_QUANTITY: "Het aantal voor {item} is niet toegestaan.",
    NOTE_TOO_LONG: "De opmerking bij {item} is te lang (max. 200 tekens).",
    ITEM_NOT_FOUND: "Een gerecht staat niet meer op het menu. Verwijder het uit je mandje.",
    ITEM_UNAVAILABLE: "{item} is niet meer beschikbaar. Verwijder het uit je mandje.",
    INVALID_OPTION: "Een keuze bij {item} is niet meer geldig. Voeg het opnieuw toe.",
    OUT_OF_STOCK: "Er is niet genoeg voorraad voor {item}. Verlaag het aantal of kies iets anders.",
    COOLDOWN: "Je verzoek is al verstuurd. Even geduld, een ober komt eraan.",
    UNKNOWN: "Er ging iets mis. Probeer het opnieuw.",
  },
  fr: {
    INVALID_TOKEN: "Cette table n'est pas (plus) active. Demandez de l'aide au personnel.",
    ORDERING_PAUSED: "Les commandes sont en pause. Réessayez plus tard.",
    RESTAURANT_CLOSED: "Le restaurant est fermé pour le moment.",
    RESTAURANT_SUSPENDED: "La commande par QR est temporairement indisponible. Commandez auprès du personnel.",
    RATE_LIMITED: "Vous venez de commander plusieurs fois. Patientez un instant.",
    EMPTY_ORDER: "Votre panier est vide.",
    TOO_MANY_LINES: "Votre commande contient trop de lignes. Divisez-la en deux.",
    INVALID_QUANTITY: "La quantité pour {item} n'est pas autorisée.",
    NOTE_TOO_LONG: "La remarque pour {item} est trop longue (max. 200 caractères).",
    ITEM_NOT_FOUND: "Un plat n'est plus au menu. Retirez-le du panier.",
    ITEM_UNAVAILABLE: "{item} n'est plus disponible. Retirez-le du panier.",
    INVALID_OPTION: "Un choix pour {item} n'est plus valable. Ajoutez-le à nouveau.",
    OUT_OF_STOCK: "Stock insuffisant pour {item}. Réduisez la quantité ou choisissez autre chose.",
    COOLDOWN: "Votre demande a déjà été envoyée. Un serveur arrive.",
    UNKNOWN: "Un problème est survenu. Réessayez.",
  },
  en: {
    INVALID_TOKEN: "This table is not active. Please ask the staff for help.",
    ORDERING_PAUSED: "Ordering is paused. Please try again later.",
    RESTAURANT_CLOSED: "The restaurant is closed right now.",
    RESTAURANT_SUSPENDED: "QR ordering is temporarily unavailable. Please order with the staff.",
    RATE_LIMITED: "You've just ordered several times. Please wait a moment.",
    EMPTY_ORDER: "Your cart is empty.",
    TOO_MANY_LINES: "Your order has too many lines. Please split it in two.",
    INVALID_QUANTITY: "The quantity for {item} is not allowed.",
    NOTE_TOO_LONG: "The note for {item} is too long (max. 200 characters).",
    ITEM_NOT_FOUND: "A dish is no longer on the menu. Remove it from your cart.",
    ITEM_UNAVAILABLE: "{item} is no longer available. Remove it from your cart.",
    INVALID_OPTION: "A choice for {item} is no longer valid. Add it again.",
    OUT_OF_STOCK: "Not enough stock for {item}. Lower the quantity or pick something else.",
    COOLDOWN: "Your request was already sent. A waiter is on the way.",
    UNKNOWN: "Something went wrong. Please try again.",
  },
};

export function errorText(code: string, detail: string | null, lang: Lang): string {
  const msg = ERRORS[lang][code] ?? ERRORS[lang]["UNKNOWN"] ?? "";
  return msg.replace("{item}", detail ?? "—");
}
