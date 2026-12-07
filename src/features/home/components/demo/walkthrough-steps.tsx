import type { ReactNode } from "react";
import { BillScreen, CloseTableCard, FloorStack, KitchenColumn } from "../mockups/DemoScreens";
import { ConfirmScreen, MenuScreen, StatusScreen } from "../mockups/GuestScreens";
import { QrTag } from "../mockups/QrTag";
import { KITCHEN_COLUMNS, type FloorTableData, type TicketData } from "../mockups/demo-data";

export type Actor = "guest" | "team";

export type WalkStep = {
  title: string;
  text: string;
  /** Who acts in this step: the guest's phone or the team's screen is marked. */
  actor: Actor;
  teamLabel: string;
  phone: ReactNode;
  team: ReactNode;
};

const ROUND: TicketData = {
  table: 4,
  time: "19:42",
  round: 1,
  minutes: 0,
  urgency: "normal",
  items: [
    { qty: 1, name: "Stoofvlees met frietjes" },
    { qty: 1, name: "Steak frites", options: "Saignant, Béarnaise" },
  ],
  action: "Start bereiding",
};
const IN_PREP: TicketData = { ...ROUND, minutes: 1, action: "Klaar" };
const OTHER_NEW = KITCHEN_COLUMNS[0]!.tickets[1]!;
const OTHER_PREP = KITCHEN_COLUMNS[1]!.tickets[0]!;

/** One table visit in eight steps, as the demo shows it. Every label is the app's own. */
export const WALK_STEPS: WalkStep[] = [
  {
    title: "De gast scant de QR-code",
    text: "Met de camera van de gsm, zonder app of account. Het menu van tafel 4 opent meteen.",
    actor: "guest",
    teamLabel: "Tafelhouder",
    phone: <MenuScreen />,
    team: <QrTag table={4} className="mx-auto w-[200px] rounded-[24px] sm:w-[220px]" />,
  },
  {
    title: "Gerechten kiezen",
    text: "De gast kiest gerechten en keuzes zoals bakwijze of saus. Bij elk gerecht staan de allergenen.",
    actor: "guest",
    teamLabel: "Keukenscherm",
    phone: <MenuScreen cartCount={2} pressed={1} />,
    team: <KitchenColumn title="Nieuw" tickets={[OTHER_NEW]} />,
  },
  {
    title: "Bestelling bevestigen",
    text: "Eerst een overzicht, dan pas verzenden. Tot dan ziet de keuken niets van tafel 4.",
    actor: "guest",
    teamLabel: "Keukenscherm",
    phone: <ConfirmScreen />,
    team: <KitchenColumn title="Nieuw" tickets={[OTHER_NEW]} />,
  },
  {
    title: "Het ticket staat in de keuken",
    text: "De bestelling verschijnt meteen op het keukenscherm, met tafelnummer, ronde en keuzes. De gast ziet dat ze ontvangen is.",
    actor: "team",
    teamLabel: "Keukenscherm",
    phone: <StatusScreen status="Ontvangen" />,
    team: <KitchenColumn title="Nieuw" tickets={[ROUND, OTHER_NEW]} fresh={4} />,
  },
  {
    title: "In bereiding",
    text: "De keuken tikt op Start bereiding. De timer loopt en de status op de gsm van de gast verandert mee.",
    actor: "team",
    teamLabel: "Keukenscherm",
    phone: <StatusScreen status="In bereiding" toast={null} />,
    team: <KitchenColumn title="In bereiding" tickets={[IN_PREP, OTHER_PREP]} fresh={4} />,
  },
  {
    title: "Klaar om te serveren",
    text: "Zodra de keuken op Klaar tikt, staat tafel 4 bovenaan in het zaaloverzicht op de gsm van de obers.",
    actor: "team",
    teamLabel: "Zaaloverzicht",
    phone: <StatusScreen status="Klaar" toast={null} />,
    team: (
      <FloorStack
        first={{
          number: 4,
          area: "Zaal",
          minutes: 18,
          look: "attention",
          badges: [{ label: "1 klaar om te serveren", tone: "ok" }],
        }}
      />
    ),
  },
  {
    title: "Rekening vragen",
    text: "De gast vraagt de rekening en kiest eventueel al kaart of contant. In de zaal springt tafel 4 meteen naar boven.",
    actor: "guest",
    teamLabel: "Zaaloverzicht",
    phone: <BillScreen />,
    team: (
      <FloorStack
        first={{
          number: 4,
          area: "Zaal",
          minutes: 54,
          look: "urgent",
          badges: [{ label: "Rekening · kaart", tone: "alert" }],
        }}
      />
    ),
  },
  {
    title: "Afrekenen aan je eigen kassa",
    text: "Afrekenen gebeurt bij de ober of aan de kassa, zoals vandaag. Daarna sluit de ober de tafel af en start de volgende scan een nieuw bezoek.",
    actor: "team",
    teamLabel: "Zaaloverzicht",
    phone: <StatusScreen status="Geserveerd" toast="Verstuurd! Een ober komt eraan." />,
    team: <CloseTableCard />,
  },
];
