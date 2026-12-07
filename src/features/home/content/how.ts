/** Texts of /hoe-het-werkt. Every line describes something the app does today (docs/SPEC.md, README.md). */

export const PARTS = [
  {
    part: "Tafelhouder met QR-code",
    what: "Een verzorgde houder op elke tafel met een unieke QR-code.",
    value: "Gasten vinden het menu meteen, op een vaste plek.",
  },
  {
    part: "Digitaal menu",
    what: "Gerechten en allergeneninformatie, op te roepen via de QR-code.",
    value: "Gasten raadplegen zelf kaart en allergenen.",
  },
  {
    part: "Bestelsysteem",
    what: "De bestelling gaat per tafel naar het bestaande kassasysteem.",
    value: "Een duidelijk overzicht voor keuken en personeel.",
  },
  {
    part: "Persoonlijke betaling",
    what: "Afrekenen via de ober of aan de kassa, niet via het platform.",
    value: "Het persoonlijke contact blijft behouden.",
  },
  {
    part: "Personalisatie",
    what: "QR-code, menu en eventueel logo op maat van de zaak.",
    value: "Past bij de eigen uitstraling.",
  },
];

export const GUEST_ITEMS = [
  "Geen app en geen account: de camera van de gsm volstaat",
  "Menu in het Nederlands, Frans en Engels",
  "Zoeken op de kaart en gerechten met bepaalde allergenen verbergen",
  "Keuzes zoals bakwijze of saus, en een opmerking per gerecht",
  "Meerdere rondes per bezoek, met de status live op de gsm",
  "Ober roepen en de rekening vragen met één tik",
];

export const KITCHEN_ITEMS = [
  "Nieuwe bestellingen verschijnen meteen, per tafel en per ronde",
  "Drie stappen: nieuw, in bereiding en klaar; terugzetten kan",
  "Een timer per ticket die oranje en rood kleurt na je eigen drempels",
  "Filteren op keuken of bar",
  "Gerechten op uitverkocht zetten en bestellen even pauzeren",
  "Het scherm blijft aan en waarschuwt als het geluid uit staat",
];

export const FLOOR_ITEMS = [
  "Tafels gesorteerd op wat eerst moet: ober geroepen, rekening, eten klaar",
  "Geluid en trillen bij een nieuwe bestelling of vraag",
  "Bij de rekening zie je of de gast contant of met kaart wil betalen",
  "Zelf een bestelling ingeven voor gasten die liever mondeling bestellen",
  "Per ronde aanduiden dat ze in de kassa is ingeboekt",
  "De tafel afsluiten na het afrekenen; de volgende scan start een nieuw bezoek",
];

export const OWNER_ITEMS = [
  "Een checklist om te starten: logo, openingsuren, tafels, menu en personeel",
  "Menu met foto’s, keuzes, vertalingen en allergenen, gesorteerd met slepen",
  "Je kaart in één keer importeren uit een CSV-bestand",
  "Tafels per zone, zoals zaal en terras, met QR-codes als PDF, PNG of SVG",
  "Personeel uitnodigen als eigenaar, manager, ober of keuken",
  "Voorraad en recepten, zodat gerechten vanzelf uitverkocht raken",
];

export const SAFETY_ITEMS = [
  "Table ReFit verwerkt geen betalingen en toont niets dat op een kasticket lijkt.",
  "Bestellen kan alleen aan een actieve tafel, als je zaak bestellingen aanneemt en binnen je openingsuren.",
  "Wil je extra zekerheid, dan bevestigt een ober eerst de eerste bestelling van elk tafelbezoek.",
  "Een dubbele tik bij slechte wifi geeft nooit een dubbele bestelling.",
  "Een tafelcode geeft alleen toegang tot die ene tafel, nooit tot andere gegevens van je zaak.",
];

export const COMPARISON = [
  {
    solution: "Losse QR-menuhouder",
    solves: "Toegang tot een digitale kaart",
    missing: "Vaak alleen een menu, geen bestelling naar de kassa",
  },
  {
    solution: "Digitaal bestelplatform",
    solves: "Digitaal bestellen",
    missing: "Geen vaste, verzorgde plek op tafel",
  },
  {
    solution: "Volledig kassasysteem",
    solves: "Bestellingen, voorraad, rapportering",
    missing: "Vaak breder, technischer en duurder",
  },
  {
    solution: "Bestellen via de ober",
    solves: "Persoonlijk advies",
    missing: "Veel heen-en-weer bij standaardbestellingen",
  },
  {
    solution: "Table ReFit",
    solves: "Houder op tafel, digitaal menu en bestelling per tafel naar de kassa",
    missing: "Vraagt een koppeling met het bestaande systeem",
  },
];

export const NOT_DOING = [
  {
    title: "We vervangen geen personeel",
    text: "Ontvangst, advies, bediening en afrekenen blijven bij het team. Table ReFit neemt alleen repetitief werk uit handen.",
  },
  {
    title: "We verwerken geen betalingen",
    text: "Daardoor raken we geen bankgegevens aan en blijft het contact bij het afrekenen behouden.",
  },
  {
    title: "We dwingen niemand digitaal te bestellen",
    text: "Gasten die liever persoonlijk bestellen, kunnen dat altijd blijven doen.",
  },
];

export const POS_POINTS = [
  {
    title: "Vooraf nagekeken",
    text: "Voor elke zaak controleren we eerst of je kassasysteem technisch kan aansluiten. Pas daarna starten we een test.",
  },
  {
    title: "Opnieuw bij een storing",
    text: "Geraakt een bestelling niet in de kassa, dan probeert het systeem opnieuw en ziet de zaal een waarschuwing.",
  },
  {
    title: "Ook zonder koppeling",
    text: "Kan je kassa nog niet aansluiten, dan tikt je team de bestelling in en duidt ze aan als ingeboekt.",
  },
];
