/**
 * Content shown inside the app mock-ups on the website. Dishes, prices, allergens and labels come
 * from the demo restaurant seed (drizzle/migrations/0002) and the app's own texts, so the
 * website shows what the app really shows.
 */
export const DEMO_RESTAURANT = "Demobistro";
export const DEMO_TABLE = 4;

export type MockDish = { name: string; description: string; price: string; allergens: string[] };

export const MAINS: MockDish[] = [
  {
    name: "Stoofvlees met frietjes",
    description: "Op grootmoeders wijze, met bruin bier",
    price: "€ 21,50",
    allergens: ["Gluten", "Selder", "Mosterd"],
  },
  {
    name: "Steak frites",
    description: "Belgisch witblauw, 250 g",
    price: "€ 26,00",
    allergens: [],
  },
  {
    name: "Vol-au-vent",
    description: "Kip, balletjes en champignons in roomsaus",
    price: "€ 20,00",
    allergens: ["Gluten", "Melk", "Eieren", "Selder"],
  },
  {
    name: "Konijn met pruimen",
    description: "Gestoofd in Westmalle",
    price: "€ 24,00",
    allergens: ["Gluten", "Selder", "Sulfieten"],
  },
];

export const ORDER_LINES = [
  { qty: 1, name: "Stoofvlees met frietjes", options: "", price: "€ 21,50" },
  { qty: 1, name: "Steak frites", options: "Saignant, Béarnaise", price: "€ 26,00" },
];
export const ORDER_TOTAL = "€ 47,50";

export type TicketData = {
  table: number;
  time: string;
  round: number;
  minutes: number;
  urgency: "normal" | "warn" | "alert";
  items: { qty: number; name: string; options?: string; note?: string }[];
  action?: string;
};

export const KITCHEN_COLUMNS: { title: string; hint: string; tickets: TicketData[] }[] = [
  {
    title: "Nieuw",
    hint: "Nog niet gestart",
    tickets: [
      {
        table: 4,
        time: "19:42",
        round: 1,
        minutes: 1,
        urgency: "normal",
        items: [
          { qty: 1, name: "Stoofvlees met frietjes" },
          { qty: 1, name: "Steak frites", options: "Saignant, Béarnaise" },
        ],
        action: "Start bereiding",
      },
      {
        table: 9,
        time: "19:40",
        round: 2,
        minutes: 3,
        urgency: "normal",
        items: [{ qty: 2, name: "Dame blanche" }],
        action: "Start bereiding",
      },
    ],
  },
  {
    title: "In bereiding",
    hint: "Wordt klaargemaakt",
    tickets: [
      {
        table: 2,
        time: "19:31",
        round: 1,
        minutes: 12,
        urgency: "warn",
        items: [
          { qty: 2, name: "Vol-au-vent", note: "1× zonder champignons" },
          { qty: 1, name: "Huisgemaakte paté" },
        ],
        action: "Klaar",
      },
      {
        table: 7,
        time: "19:20",
        round: 1,
        minutes: 23,
        urgency: "alert",
        items: [
          { qty: 1, name: "Konijn met pruimen" },
          { qty: 1, name: "Spareribs" },
        ],
        action: "Klaar",
      },
    ],
  },
  {
    title: "Klaar",
    hint: "Klaar om te serveren",
    tickets: [
      {
        table: 5,
        time: "19:35",
        round: 1,
        minutes: 8,
        urgency: "normal",
        items: [
          { qty: 1, name: "Balletjes in tomatensaus" },
          { qty: 1, name: "Boulets à la liégeoise" },
        ],
      },
    ],
  },
];

export type FloorTableData = {
  number: number;
  area: string;
  minutes?: number;
  look: "urgent" | "attention" | "busy" | "free";
  badges: { label: string; tone: "alert" | "warn" | "ok" | "muted" }[];
};

export const FLOOR_TABLES: FloorTableData[] = [
  {
    number: 3,
    area: "Zaal",
    minutes: 52,
    look: "urgent",
    badges: [{ label: "Ober geroepen", tone: "alert" }],
  },
  {
    number: 8,
    area: "Terras",
    minutes: 71,
    look: "urgent",
    badges: [{ label: "Rekening · kaart", tone: "alert" }],
  },
  {
    number: 5,
    area: "Zaal",
    minutes: 24,
    look: "attention",
    badges: [{ label: "1 klaar om te serveren", tone: "ok" }],
  },
  {
    number: 4,
    area: "Zaal",
    minutes: 6,
    look: "busy",
    badges: [{ label: "In te boeken in kassa (1)", tone: "muted" }],
  },
  {
    number: 2,
    area: "Zaal",
    minutes: 31,
    look: "busy",
    badges: [{ label: "Bezet", tone: "muted" }],
  },
  {
    number: 7,
    area: "Terras",
    minutes: 40,
    look: "busy",
    badges: [{ label: "Bezet", tone: "muted" }],
  },
  { number: 1, area: "Zaal", look: "free", badges: [{ label: "Vrij", tone: "muted" }] },
  { number: 6, area: "Zaal", look: "free", badges: [{ label: "Vrij", tone: "muted" }] },
];

export const DASHBOARD_NAV = [
  "Vandaag",
  "Menu",
  "Tafels",
  "QR-codes",
  "Voorraad",
  "Personeel",
  "Kassa",
  "Instellingen",
];
