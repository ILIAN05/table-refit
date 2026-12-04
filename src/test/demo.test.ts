import { describe, expect, it } from "vitest";
import type { Menu, VisitRound } from "@/features/guest/types";
import {
  buildStationLookup,
  computeTabletScale,
  roundsToPreviewTickets,
  tableNumberFromToken,
} from "@/features/kitchen/demo-preview";
import { DEMO_TABLE_TOKENS, isDemoEnabled } from "@/lib/demo";

describe("demo flag", () => {
  it("is hidden only when VITE_ENABLE_DEMO is 'false'", () => {
    expect(isDemoEnabled("false")).toBe(false);
    expect(isDemoEnabled(undefined)).toBe(true);
    expect(isDemoEnabled("true")).toBe(true);
  });

  it("lists tables demo-t01 to demo-t10", () => {
    expect(DEMO_TABLE_TOKENS).toHaveLength(10);
    expect(DEMO_TABLE_TOKENS[0]).toBe("demo-t01");
    expect(DEMO_TABLE_TOKENS[9]).toBe("demo-t10");
  });
});

describe("demo kitchen preview helpers", () => {
  it("parses table numbers from demo tokens with safe fallback", () => {
    expect(tableNumberFromToken("demo-t01")).toBe(1);
    expect(tableNumberFromToken("demo-t10")).toBe(10);
    expect(tableNumberFromToken("custom-token")).toBe(1);
  });

  it("maps active rounds to sorted tickets and applies local status overrides", () => {
    const rounds: VisitRound[] = [
      {
        order_id: "o-2",
        round_number: 2,
        status: "new",
        needs_confirmation: false,
        cancel_reason: null,
        created_at: "2026-12-04T12:05:00.000Z",
        items: [
          {
            name: "Duvel",
            menu_item_id: "m-duvel",
            quantity: 2,
            note: null,
            options: [],
            unit_price: 5.5,
          },
        ],
      },
      {
        order_id: "o-1",
        round_number: 1,
        status: "new",
        needs_confirmation: false,
        cancel_reason: null,
        created_at: "2026-12-04T12:00:00.000Z",
        items: [
          {
            name: "Steak frites",
            menu_item_id: "m-steak",
            quantity: 1,
            note: "Zonder zout",
            options: [{ id: "opt-1", name: "Saignant", name_fr: null, name_en: null }],
            unit_price: 26,
          },
        ],
      },
      {
        order_id: "o-served",
        round_number: 3,
        status: "served",
        needs_confirmation: false,
        cancel_reason: null,
        created_at: "2026-12-04T12:10:00.000Z",
        items: [],
      },
    ];

    const tickets = roundsToPreviewTickets(rounds, 4, {
      "o-1": "in_preparation",
      "o-2": "cancelled",
    });

    expect(tickets).toHaveLength(1);
    expect(tickets[0]).toEqual({
      id: "o-1",
      status: "in_preparation",
      created_at: "2026-12-04T12:00:00.000Z",
      round_number: 1,
      table_number: 4,
      items: [
        {
          id: "o-1-0",
          menu_item_id: "m-steak",
          name: "Steak frites",
          quantity: 1,
          note: "Zonder zout",
          options: ["Saignant"],
        },
      ],
    });
  });

  it("builds a kitchen/bar station lookup from guest menu categories", () => {
    const menu: Menu = {
      categories: [
        {
          id: "c-1",
          name: "Hoofdgerechten",
          name_fr: null,
          name_en: null,
          station: "kitchen",
          items: [
            {
              id: "m-steak",
              name: "Steak frites",
              name_fr: null,
              name_en: null,
              description: null,
              description_fr: null,
              description_en: null,
              price: 26,
              image_url: null,
              allergens: [],
              orderable: true,
              options: [],
            },
          ],
        },
        {
          id: "c-2",
          name: "Bieren",
          name_fr: null,
          name_en: null,
          station: "bar",
          items: [
            {
              id: "m-duvel",
              name: "Duvel",
              name_fr: null,
              name_en: null,
              description: null,
              description_fr: null,
              description_en: null,
              price: 5.5,
              image_url: null,
              allergens: ["gluten"],
              orderable: true,
              options: [],
            },
          ],
        },
      ],
    };

    const stationOf = buildStationLookup(menu);
    expect(stationOf("m-steak")).toBe("kitchen");
    expect(stationOf("m-duvel")).toBe("bar");
    expect(stationOf("unknown")).toBeUndefined();
  });

  it("clamps tablet scale cleanly across tablet and desktop widths", () => {
    expect(computeTabletScale(0, 1040)).toBe(0.75);
    expect(computeTabletScale(520, 1040)).toBe(0.5);
    expect(computeTabletScale(780, 1040)).toBe(0.75);
    expect(computeTabletScale(1200, 1040)).toBe(1);
    expect(computeTabletScale(200, 1040)).toBe(0.45);
  });
});
