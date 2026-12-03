/**
 * Questions and answers for the FAQ page, the home page and the FAQPage JSON-LD.
 * Every answer describes what the app really does (docs/SPEC.md, README.md).
 */
export type Faq = { id: string; q: string; a: string };
export type FaqGroup = { title: string; items: Faq[] };

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: "Voor je gasten",
    items: [
      {
        id: "app",
        q: "Moeten gasten een app installeren of een account maken?",
        a: "Nee. De camera van de gsm opent de bestelpagina van die tafel in de browser. Gasten hoeven niets te installeren en niet aan te melden.",
      },
      {
        id: "ober",
        q: "Wat als een gast liever bij de ober bestelt?",
        a: "Dat kan altijd. We dwingen niemand om digitaal te bestellen. Je team kan in het zaaloverzicht ook zelf een bestelling ingeven voor een tafel.",
      },
      {
        id: "talen",
        q: "In welke talen kunnen gasten bestellen?",
        a: "In het Nederlands, Frans en Engels. De gast kiest de taal bovenaan de pagina; jij vult de vertalingen van je gerechten in je dashboard in.",
      },
      {
        id: "allergenen",
        q: "Hoe tonen jullie allergenen?",
        a: "Per gerecht duid je aan welke van de 14 Europese allergenen erin zitten. Gasten zien ze bij elk gerecht en kunnen gerechten met bepaalde allergenen verbergen. Bij twijfel vraagt de pagina om het personeel aan te spreken.",
      },
    ],
  },
  {
    title: "Kassa en betalen",
    items: [
      {
        id: "betalen",
        q: "Kunnen gasten via Table ReFit betalen?",
        a: "Nee, bewust niet. Afrekenen gebeurt bij de ober of aan de kassa, zoals in je zaak gebruikelijk. Het overzicht op de gsm is uitdrukkelijk geen kasticket; het officiële ticket komt uit je eigen kassa.",
      },
      {
        id: "kassa",
        q: "Werkt Table ReFit met mijn kassasysteem?",
        a: "Dat kijken we voor elke zaak vooraf na. Pas als je kassasysteem technisch kan aansluiten, starten we een test. Zolang er geen koppeling is, tikt je team de bestelling in de kassa en duidt ze in het zaaloverzicht aan als ingeboekt.",
      },
      {
        id: "storing",
        q: "Wat gebeurt er als een bestelling niet in de kassa geraakt?",
        a: "Het systeem probeert automatisch opnieuw. Lukt het na enkele pogingen nog niet, dan ziet de zaal een waarschuwing bij die bestelling, zodat niets ongemerkt verloren gaat.",
      },
    ],
  },
  {
    title: "In je zaak",
    items: [
      {
        id: "personeel",
        q: "Vervangt Table ReFit personeel?",
        a: "Nee. Ontvangst, advies, bediening en afrekenen blijven bij je team. Table ReFit neemt alleen het herhaalwerk over: de kaart tonen, vragen over allergenen beantwoorden en bestellingen doorgeven.",
      },
      {
        id: "uitverkocht",
        q: "Wat als een gerecht op is?",
        a: "De keuken zet het met één tik op uitverkocht; gasten zien het dan grijs en kunnen het niet meer bestellen. Koppel je ingrediënten aan gerechten, dan gebeurt dat vanzelf zodra er iets op is.",
      },
      {
        id: "misbruik",
        q: "Kan iemand thuis bestellen met een foto van de QR-code?",
        a: "Bestellingen worden alleen aanvaard als de tafel actief is, je zaak bestellingen aanneemt en binnen je openingsuren. Wil je extra zekerheid, dan laat je de eerste bestelling van elk tafelbezoek bevestigen door een ober.",
      },
      {
        id: "menu",
        q: "Wie beheert het menu?",
        a: "Jij, in je eigen dashboard: gerechten, prijzen, foto’s, keuzes zoals bakwijze of saus, vertalingen en allergenen. Je sorteert met slepen of importeert je kaart in één keer uit een CSV-bestand.",
      },
      {
        id: "houder",
        q: "Wat staat er op de tafelhouder?",
        a: "Een unieke QR-code per tafel, met het tafelnummer eronder. De code wordt gegraveerd met extra foutcorrectie, zodat ze leesbaar blijft bij kleine slijtage. Je logo kan erbij.",
      },
    ],
  },
  {
    title: "Pilot en prijs",
    items: [
      {
        id: "doelgroep",
        q: "Voor welke zaken is Table ReFit bedoeld?",
        a: "Voor onafhankelijke restaurants, brasserieën, lunchbars en koffiezaken met zitplaatsen, bij voorkeur met minstens een achttal tafels. We starten in Gent en het Waasland. Grote ketens, franchises, hotelgroepen en afhaalzaken vallen voorlopig buiten onze doelgroep.",
      },
      {
        id: "prijs",
        q: "Wat kost Table ReFit?",
        a: "De prijs ligt nog niet vast. Tijdens de pilot meten we samen met de deelnemende zaken welke prijs ze ervoor willen betalen.",
      },
      {
        id: "pilot",
        q: "Hoe kan mijn zaak meedoen aan de pilot?",
        a: "Vraag een demo aan. We tonen het prototype in je zaak, kijken na of je kassasysteem kan aansluiten en spreken daarna een test af.",
      },
    ],
  },
];

export const ALL_FAQS: Faq[] = FAQ_GROUPS.flatMap((g) => g.items);

export function faqsById(ids: string[]): Faq[] {
  return ids.flatMap((id) => ALL_FAQS.filter((f) => f.id === id));
}

export function faqJsonLd(items: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}
