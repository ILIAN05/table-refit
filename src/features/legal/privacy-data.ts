export type TocItem = {
  id: string;
  label: string;
};

export const PRIVACY_TOC: readonly TocItem[] = [
  { id: "wie-zijn-wij", label: "1. Wie zijn wij?" },
  { id: "welke-gegevens", label: "2. Welke gegevens gebruiken wij?" },
  { id: "delen-en-beveiliging", label: "3. Delen en beveiliging" },
  { id: "jouw-rechten", label: "4. Jouw rechten" },
  { id: "gasten-en-wijzigingen", label: "5. Gasten van restaurants en wijzigingen" },
];

export type ProcessingRow = {
  purpose: string;
  data: string;
  legalBasis: string;
  retention: string;
};

export const PROCESSING_ROWS: readonly ProcessingRow[] = [
  {
    purpose: "Offertes, bestellingen, levering en facturatie",
    data: "Naam en functie contactpersoon, bedrijfsnaam, e-mail, telefoon, leveradres, factuurgegevens, bestelhistoriek",
    legalBasis: "Uitvoering van de overeenkomst; wettelijke verplichting (boekhouding)",
    retention: "10 jaar na het boekjaar (boekhoudplicht)",
  },
  {
    purpose: "Klachten, garantie en service",
    data: "Contactgegevens, omschrijving en foto's van het probleem, correspondentie",
    legalBasis:
      "Uitvoering van de overeenkomst; ons gerechtvaardigd belang om klachten correct af te handelen",
    retention: "Tot het einde van de actie, uiterlijk 31 augustus 2027",
  },
  {
    purpose: "Account op het digitale menu- en bestelsysteem van het restaurant",
    data: "E-mailadres, naam, menu, instellingen van het restaurant",
    legalBasis: "Uitvoering van de overeenkomst",
    retention: "Zolang het account actief is, daarna 1 maand",
  },
  {
    purpose: "Nieuwsbrief en promotie",
    data: "Naam, e-mailadres",
    legalBasis:
      "Toestemming voor prospecten; gerechtvaardigd belang voor bestaande klanten, met opt-out (altijd intrekbaar of te weigeren)",
    retention: "Tot intrekking van de toestemming",
  },
  {
    purpose: "Contactformulier en e-mails",
    data: "Naam, e-mailadres, inhoud van het bericht",
    legalBasis:
      "Ons gerechtvaardigd belang om vragen te beantwoorden; bij een offertevraag: precontractuele maatregelen",
    retention: "1 jaar na het laatste contact",
  },
  {
    purpose: "Website",
    data: "Technische gegevens (IP-adres, browser) via noodzakelijke cookies",
    legalBasis: "Gerechtvaardigd belang (noodzakelijke cookies); toestemming (overige)",
    retention: "Cookies: zie cookiebanner, maximaal 12 maanden",
  },
  {
    purpose: "Crowdfunding en flyers",
    data: "Donaties lopen via GoFundMe, dat zelf verantwoordelijk is voor die gegevens. Wij zien enkel wat GoFundMe ons toont (bv. naam en bedrag).",
    legalBasis: "Gerechtvaardigd belang (donateurs bedanken)",
    retention: "Tot het einde van de actie, uiterlijk 31 augustus 2027",
  },
];

export const PROCESSORS: readonly string[] = [
  "De bouwer en host van ons bestelsysteem.",
  "E-mail-, nieuwsbrief- en websitedienst.",
  "Onze boekhouder of boekhoudtool.",
  "Overheden, wanneer de wet dat eist.",
];

export const DATA_RIGHTS: readonly { title: string; text: string }[] = [
  {
    title: "Inzage",
    text: "welke gegevens wij van je hebben en wat we ermee doen.",
  },
  {
    title: "Verbetering",
    text: "onjuiste of onvolledige gegevens aanpassen.",
  },
  {
    title: "Verwijdering",
    text: "je gegevens wissen, tenzij een wet ons verplicht ze te bewaren (zoals facturen).",
  },
  {
    title: "Beperking",
    text: "de verwerking tijdelijk stopzetten.",
  },
  {
    title: "Overdraagbaarheid",
    text: "je gegevens in een gangbaar formaat ontvangen of laten doorgeven.",
  },
  {
    title: "Bezwaar",
    text: "je verzetten tegen verwerking op basis van ons gerechtvaardigd belang, en altijd tegen direct marketing.",
  },
  {
    title: "Toestemming intrekken",
    text: "op elk moment, bv. via de afmeldlink in elke nieuwsbrief. Dit raakt de verwerking daarvoor niet.",
  },
];

export const GUEST_PRIVACY_POINTS: readonly string[] = [
  "Wij vragen van gasten geen account en zo weinig gegevens mogelijk: tafelnummer, bestelling en tijdstip.",
  "Wij sluiten met elk restaurant een verwerkersovereenkomst met de verplichte afspraken (art. 28 AVG): enkel handelen op instructie, geheimhouding, beveiliging, hulp bij rechten van gasten, melding van datalekken, wissen of teruggeven bij het einde.",
  "Gasten die hun rechten willen uitoefenen, richten zich tot het restaurant. Zij mogen ons ook mailen, dan geven wij hun vraag door.",
];
