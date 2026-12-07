import type { TocItem } from "./privacy-data";

export type TermsClause = {
  number: string;
  text: string;
};

export type TermsArticle = {
  id: string;
  number: number;
  title: string;
  clauses: readonly TermsClause[];
};

export const TERMS_ARTICLES: readonly TermsArticle[] = [
  {
    id: "art-1",
    number: 1,
    title: "Definities",
    clauses: [
      {
        number: "1.1",
        text: 'Table ReFit: de feitelijke vereniging Table ReFit, opgericht in het kader van de bachelorproef Bedrijfsmanagement aan Arteveldehogeschool, met zetel te Jozef Cardijnlaan 28 Nieuwpoort, e-mail info@tablerefit.be, hierna ook "wij" of "de verkoper".',
      },
      {
        number: "1.2",
        text: "Klant: elke natuurlijke persoon of rechtspersoon die handelt voor beroepsmatige doeleinden, bijvoorbeeld een restaurant of andere horecazaak.",
      },
      {
        number: "1.3",
        text: "Producten: de modulaire tafelorganizer van Table ReFit (basisversie en all-in-one versie), losse modules en toebehoren.",
      },
      {
        number: "1.4",
        text: "Digitale dienst: de QR-code op het product en de pagina's waarnaar die verwijst, zoals het digitale menu en het bestelsysteem.",
      },
      {
        number: "1.5",
        text: "Overeenkomst: elke offerte, bestelling of koop tussen Table ReFit en de klant.",
      },
    ],
  },
  {
    id: "art-2",
    number: 2,
    title: "Toepassingsgebied en aanvaarding",
    clauses: [
      {
        number: "2.1",
        text: "Deze voorwaarden zijn van toepassing op alle offertes, bestellingen en overeenkomsten van Table ReFit met klanten die professioneel handelen. De eigen (aankoop)voorwaarden van de klant zijn uitgesloten. Afwijken kan enkel schriftelijk en uitdrukkelijk.",
      },
      {
        number: "2.2",
        text: "Wij bezorgen deze voorwaarden aan de klant vóór het sluiten van de overeenkomst: als bijlage bij de offerte, via een link op onze website en via de bestelpagina. Bij online bestellen moet de klant een vakje aanvinken om de voorwaarden te aanvaarden voor hij kan bestellen. Zo heeft de klant de mogelijkheid om kennis te nemen van de voorwaarden en ze te aanvaarden (art. 5.23 BW).",
      },
      {
        number: "2.3",
        text: "Onze producten zijn bedoeld voor professioneel gebruik. Wie toch als consument koopt, behoudt de dwingende bescherming van het consumentenrecht. In dat geval gelden deze voorwaarden enkel voor zover ze daarmee niet in strijd zijn.",
      },
    ],
  },
  {
    id: "art-3",
    number: 3,
    title: "Offertes en bestellingen",
    clauses: [
      {
        number: "3.1",
        text: "Onze offertes zijn vrijblijvend en geldig gedurende 30 kalenderdagen, tenzij anders vermeld.",
      },
      {
        number: "3.2",
        text: "Een bestelling is pas bindend nadat wij ze uitdrukkelijk en schriftelijk (ook per e-mail) hebben aanvaard.",
      },
      {
        number: "3.3",
        text: "Annuleren of wijzigen van een bestelling kan enkel met onze voorafgaande schriftelijke toestemming. Is het product al geproduceerd of aangepast voor de klant (bv. met eigen logo of QR-link), dan is annuleren niet meer mogelijk. Betaalde voorschotten worden dan niet terugbetaald.",
      },
      {
        number: "3.4",
        text: "Foto's, afmetingen en kleuren op onze website en offertes zijn indicatief. Onze producten zijn van hout (o.a. MDF met eikenfineer) en tonen natuurlijke verschillen in nerf en kleur. Dit is geen gebrek.",
      },
    ],
  },
  {
    id: "art-4",
    number: 4,
    title: "Prijzen",
    clauses: [
      {
        number: "4.1",
        text: "Alle prijzen zijn in euro en exclusief btw. We zijn niet btw-plichtig.",
      },
      {
        number: "4.2",
        text: "De prijs op de offerte of bestelbon is de totale prijs voor de klant. Verzendkosten staan er apart op.",
      },
      {
        number: "4.3",
        text: "Wij mogen de prijs aanpassen als de kostprijs van materialen (zoals hout of fineer) tussen offerte en levering aantoonbaar stijgt. De klant mag dan kosteloos annuleren.",
      },
    ],
  },
  {
    id: "art-5",
    number: 5,
    title: "Facturatie en betaling",
    clauses: [
      {
        number: "5.1",
        text: "Facturen zijn betaalbaar binnen 14 kalenderdagen na factuurdatum, op het rekeningnummer op de factuur. Voor een eerste bestelling mogen wij een voorschot of betaling vóór levering vragen. Is de factuur op de vervaldag niet betaald, dan sturen wij een herinnering per e-mail, waarin de klant 7 kalenderdagen krijgt om alsnog te betalen. Blijft betaling daarna uit, dan wordt het abonnement stopgezet binnen de 14 kalenderdagen.",
      },
      {
        number: "5.2",
        text: "Bij te late betaling is zonder ingebrekestelling van rechtswege een intrest verschuldigd van 12% per jaar op het openstaande bedrag, plus een forfaitaire schadevergoeding van 10% met een minimum van €40. Dit geldt onverminderd ons recht op hogere schadevergoeding als we die bewijzen.",
      },
      {
        number: "5.3",
        text: "Bij niet-betaling op de vervaldag worden alle openstaande facturen onmiddellijk opeisbaar. Wij mogen dan, na ingebrekestelling, verdere leveringen opschorten.",
      },
      {
        number: "5.4",
        text: "De klant mag zijn betaling niet opschorten of verrekenen met een eigen vordering, ook niet bij een klacht.",
      },
    ],
  },
  {
    id: "art-6",
    number: 6,
    title: "Levering",
    clauses: [
      {
        number: "6.1",
        text: "Wij leveren op het leveradres dat de klant opgeeft, per post of eigen middelen, of door afhaling op afspraak. De klant zorgt dat de leveringsplaats bereikbaar is en dat iemand de goederen in ontvangst neemt. Zo niet, dan draagt de klant de extra kosten (nieuwe levering, bewaring). Dreigt de levering later te gebeuren dan de vermelde termijn, dan brengen wij de klant daar zo snel mogelijk schriftelijk (ook per e-mail) van op de hoogte, met de nieuwe verwachte leverdatum.",
      },
      {
        number: "6.2",
        text: "Leveringstermijnen zijn indicatief en starten pas als wij de bestelling hebben aanvaard en, indien gevraagd, het voorschot hebben ontvangen. Standaard leveren wij binnen 14 werkdagen. Omdat de producten op bestelling worden gelaserd, kan dit bij grote aantallen langer duren.",
      },
      {
        number: "6.3",
        text: "Een late levering, ook door een vertraging van de koerier, geeft de klant geen recht op schadevergoeding. De klant mag de overeenkomst pas ontbinden als wij, na schriftelijke ingebrekestelling, nog niet leveren binnen 30 kalenderdagen.",
      },
      {
        number: "6.4",
        text: "Wij mogen in verschillende zendingen leveren. Elke zending mag apart worden gefactureerd.",
      },
    ],
  },
  {
    id: "art-7",
    number: 7,
    title: "Risico en eigendomsvoorbehoud",
    clauses: [
      {
        number: "7.1",
        text: "Het risico van verlies of beschadiging gaat over op de klant zodra wij de goederen aan de koerier of de klant overhandigen.",
      },
      {
        number: "7.2",
        text: "De goederen blijven onze eigendom tot de klant de hoofdsom, kosten en intresten volledig heeft betaald. Tot dan mag de klant de goederen niet verpanden of in zekerheid geven. De klant verwittigt ons meteen als derden beslag leggen op de goederen.",
      },
    ],
  },
  {
    id: "art-8",
    number: 8,
    title: "Klachten en non-conformiteit",
    clauses: [
      {
        number: "8.1",
        text: "De klant controleert de goederen meteen bij levering. Zichtbare gebreken, ontbrekende onderdelen en afwijkingen van de bestelling meldt hij uiterlijk 7 kalenderdagen na levering schriftelijk per e-mail aan info@tablerefit.be, met foto's en een omschrijving. Wij bevestigen de ontvangst.",
      },
      {
        number: "8.2",
        text: "Verborgen gebreken meldt de klant binnen 7 kalenderdagen na ontdekking, en uiterlijk 6 maanden na levering, met een gedetailleerde omschrijving. Na die termijnen is elke klacht uitgesloten.",
      },
      {
        number: "8.3",
        text: "Een klacht schort de betalingsverplichting niet op.",
      },
      {
        number: "8.4",
        text: 'Bij een gegronde klacht kiezen wij tussen herstellen, vervangen of een creditnota voor het betwiste deel. De klant mag goederen alleen terugsturen na ons voorafgaand schriftelijk akkoord. Terugzending om andere redenen ("niet tevreden") is niet mogelijk.',
      },
    ],
  },
  {
    id: "art-9",
    number: 9,
    title: "Garantie en gebruik",
    clauses: [
      {
        number: "9.1",
        text: "Wij verlenen een commerciële garantie van 6 maanden op productie- en materiaalfouten, en uiterlijk tot 31 augustus 2027 (zie artikel 14). Er geldt geen wettelijke garantie zoals bij consumenten.",
      },
      {
        number: "9.2",
        text: "De garantie vervalt bij verkeerd gebruik, eigenmachtige wijzigingen, normale slijtage of schade door vocht en reiniging met agressieve middelen. Houten producten zijn niet geschikt voor de vaatwasser.",
      },
      {
        number: "9.3",
        text: "De klant gebruikt het product volgens de gebruiksinstructies en is zelf verantwoordelijk voor de naleving van de hygiëne- en voedselveiligheidsregels in zijn zaak (zoals de FAVV-regels).",
      },
    ],
  },
  {
    id: "art-10",
    number: 10,
    title: "Aansprakelijkheid",
    clauses: [
      {
        number: "10.1",
        text: "Behalve in geval van zware fout of opzet zijn wij niet gehouden tot schadevergoeding voor schade die rechtstreeks of onrechtstreeks voortvloeit uit onze producten of diensten. Onze aansprakelijkheid is in elk geval beperkt tot de factuurwaarde van de betrokken producten.",
      },
      {
        number: "10.2",
        text: "Wij zijn nooit aansprakelijk voor onrechtstreekse schade of gevolgschade, zoals gederfde inkomsten, verlies van klanten of contracten, bij de klant of bij derden.",
      },
      {
        number: "10.3",
        text: "Deze beperkingen gelden niet bij overlijden of lichamelijk letsel veroorzaakt door onze fout, noch voor schade die wettelijk niet beperkt mag worden.",
      },
      {
        number: "10.4",
        text: "Table ReFit is een feitelijke vereniging van studenten. De klant kan zijn vorderingen enkel richten tegen Table ReFit en niet tegen de individuele leden, behalve bij zware fout of opzet van dat lid.",
      },
    ],
  },
  {
    id: "art-11",
    number: 11,
    title: "Overmacht",
    clauses: [
      {
        number: "11.1",
        text: "Bij overmacht mogen wij onze verplichtingen opschorten of de overeenkomst geheel of gedeeltelijk beëindigen, zonder schadevergoeding. Overmacht omvat o.a. brand, storing van machines of van het fablab, tekort aan grondstoffen, vertragingen of fouten bij koeriers en leveranciers, ziekte van de teamleden, examens- en vakantieperiodes aan de school, staking en overheidsmaatregelen.",
      },
      {
        number: "11.2",
        text: "Duurt de overmacht langer dan 30 dagen, dan mag elke partij de overeenkomst schriftelijk beëindigen voor het nog niet uitgevoerde deel.",
      },
    ],
  },
  {
    id: "art-12",
    number: 12,
    title: "Intellectuele eigendom",
    clauses: [
      {
        number: "12.1",
        text: "Ontwerp, vorm, merk, naam, logo, lasersnijbestanden en de inhoud van de digitale dienst blijven eigendom van Table ReFit. De klant krijgt enkel een gebruiksrecht op de gekochte producten.",
      },
      {
        number: "12.2",
        text: "De klant mag het product of ontwerp niet namaken, laten namaken of kopiëren. Levert de klant zelf logo's of teksten aan, dan garandeert hij dat hij daarvoor de rechten heeft en vrijwaart hij ons tegen claims van derden.",
      },
    ],
  },
  {
    id: "art-13",
    number: 13,
    title: "Digitale dienst en gegevensbescherming",
    clauses: [
      {
        number: "13.1",
        text: 'De QR-code verwijst naar een digitaal menu en bestelsysteem dat wij zelf beheren. Wij leveren deze digitale dienst "zoals hij is", zonder garantie op ononderbroken beschikbaarheid. Onderhoud of storingen geven geen recht op schadevergoeding. Als betalingen via het systeem lopen: die worden verwerkt door een externe betalingsdienstverlener, voor wie zijn eigen voorwaarden gelden.',
      },
      {
        number: "13.2",
        text: "Wij verwerken de contactgegevens van de klant (naam, e-mail, telefoon, adres, factuurgegevens) om bestellingen uit te voeren, te factureren en te communiceren. Rechtsgrond is de uitvoering van de overeenkomst, en voor het sturen van nieuws en promotie de toestemming van de klant. Wij bewaren gegevens niet langer dan nodig en geven ze niet door aan derden, behalve aan koeriers en dienstverleners die we nodig hebben. Alle details en rechten van de klant staan in onze privacyverklaring op de website tablerefit.be.",
      },
      {
        number: "13.3",
        text: "Verwerkt het bestelsysteem gegevens van de gasten van de klant, dan is de klant verwerkingsverantwoordelijke en zijn wij verwerker. We sluiten dan een verwerkersovereenkomst met hem.",
      },
    ],
  },
  {
    id: "art-14",
    number: 14,
    title: "Ontbinding en duur van het project",
    clauses: [
      {
        number: "14.1",
        text: "Als de klant zijn verplichtingen niet nakomt, mogen wij na ingebrekestelling onze verplichtingen opschorten of de overeenkomst zonder tussenkomst van de rechter ontbinden, als de klant binnen 14 werkdagen geen of geen nuttig gevolg geeft. Dit laat ons recht op schadevergoeding onverlet.",
      },
      {
        number: "14.2",
        text: "Table ReFit is een project dat bestaat tijdens academiejaar 2026-2027. De opgegeven contactgegevens zijn beschikbaar tot 31 augustus 2027. Daarna is er geen service na verkoop, garantie of ondersteuning van de digitale dienst meer. De klant erkent dit bij het sluiten van de overeenkomst.",
      },
    ],
  },
  {
    id: "art-15",
    number: 15,
    title: "Toepasselijk recht en bevoegde rechtbank",
    clauses: [
      {
        number: "15.1",
        text: "Op alle overeenkomsten is Belgisch recht van toepassing.",
      },
      {
        number: "15.2",
        text: "Geschillen komen uitsluitend voor de rechtbanken van het gerechtelijk arrondissement Oost-Vlaanderen, afdeling Gent.",
      },
    ],
  },
  {
    id: "art-16",
    number: 16,
    title: "Slotbepalingen",
    clauses: [
      {
        number: "16.1",
        text: "Is een bepaling nietig of niet afdwingbaar, dan blijven de andere bepalingen gelden. De nietige bepaling wordt vervangen door een geldige bepaling die het doel zo dicht mogelijk benadert.",
      },
      {
        number: "16.2",
        text: "Wij mogen deze voorwaarden aanpassen. Op een overeenkomst is de versie van toepassing die gold bij het sluiten ervan.",
      },
    ],
  },
];

export const TERMS_TOC: readonly TocItem[] = TERMS_ARTICLES.map((article) => ({
  id: article.id,
  label: `Art. ${article.number} – ${article.title}`,
}));
