import { describe, expect, it } from "vitest";
import { filterTickets, ticketUrgency } from "@/features/kitchen/logic";
import type { Ticket } from "@/features/kitchen/api";

describe("kitchen timer", () => {
  it("is normal before the warn threshold", () => expect(ticketUrgency(9, 10, 20)).toBe("normal"));
  it("turns orange at the warn threshold", () => expect(ticketUrgency(10, 10, 20)).toBe("warn"));
  it("turns red at the alert threshold", () => expect(ticketUrgency(20, 10, 20)).toBe("alert"));
});

describe("station filter", () => {
  const ticket: Ticket = {
    id: "o", status: "new", created_at: "", round_number: 1, table_number: 1,
    items: [
      { id: "1", menu_item_id: "steak", name: "Steak", quantity: 1, note: null, options: [] },
      { id: "2", menu_item_id: "duvel", name: "Duvel", quantity: 2, note: null, options: [] },
    ],
  };
  const stationOf = (id: string) => (id === "duvel" ? "bar" : "kitchen") as "bar" | "kitchen";

  it("shows only bar items on the bar filter", () => {
    expect(filterTickets([ticket], "bar", stationOf)[0]?.items.map((i) => i.name)).toEqual(["Duvel"]);
  });
  it("drops tickets without items for the station", () => {
    const barOnly = { ...ticket, items: [ticket.items[1]!] };
    expect(filterTickets([barOnly], "kitchen", stationOf)).toEqual([]);
  });
});
