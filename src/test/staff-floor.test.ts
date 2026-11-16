import { describe, expect, it } from "vitest";
import { alertIds, sortFloor, tableStatus } from "@/features/staff/floor-logic";
import type { FloorOrder, FloorTable } from "@/features/staff/types";

const NOW = new Date("2026-11-09T12:00:00Z").getTime();
const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
const session = { id: "s", opened_at: ago(60), confirmed: true };
const order = (p: Partial<FloorOrder>): FloorOrder => ({
  id: Math.random().toString(), status: "new", needs_confirmation: false, created_at: ago(1), ready_at: null, pos_booked_at: ago(0), ...p,
});
const table = (number: number, p: Partial<FloorTable> = {}): FloorTable => ({
  table_id: `t${number}`, number, area: null, session: null, requests: [], orders: [], ...p,
});

describe("floor alert ids", () => {
  it("includes requests and ready orders with distinct prefixes", () => {
    expect(alertIds([table(1, {
      requests: [{ id: "same", type: "call_waiter", payment_preference: null, created_at: ago(1) }],
      orders: [order({ id: "same", status: "ready" }), order({ id: "new", status: "new" }),
        order({ id: "served", status: "served" }), order({ id: "cancelled", status: "cancelled" })],
    }), table(2, {
      requests: [{ id: "bill", type: "request_bill", payment_preference: "cash", created_at: ago(1) }],
      orders: [order({ id: "ready2", status: "ready" })],
    })])).toEqual(["r:same", "o:same", "r:bill", "o:ready2"]);
  });
  it("alerts once for a guest order that waits for the waiter", () => {
    const waiting = order({ id: "w", needs_confirmation: true, pos_booked_at: null });
    const unbooked = order({ id: "u", pos_booked_at: null });
    const viaPos = order({ id: "p", pos_booked_at: null, pos_push_status: "pending" });
    expect(alertIds([table(1, { session, orders: [waiting, unbooked, viaPos] })])).toEqual(["n:w", "n:u"]);
    // same id before and after confirmation, so confirming does not beep a second time
    expect(alertIds([table(1, { session, orders: [{ ...waiting, needs_confirmation: false }] })])).toEqual(["n:w"]);
  });
  it("returns no alerts for free tables", () => {
    expect(alertIds([table(1)])).toEqual([]);
  });
});

describe("staff floor sorting", () => {
  it("orders requests > ready > confirmation > unbooked > occupied > free", () => {
    const tables = [
      table(1),
      table(2, { session }),
      table(3, { session, orders: [order({ pos_booked_at: null })] }),
      table(4, { session, orders: [order({ needs_confirmation: true })] }),
      table(5, { session, orders: [order({ status: "ready", ready_at: ago(2) })] }),
      table(6, { session, requests: [{ id: "r", type: "call_waiter", payment_preference: null, created_at: ago(1) }] }),
    ];
    expect(sortFloor(tables, NOW).map((x) => x.table.number)).toEqual([6, 5, 4, 3, 2, 1]);
  });

  it("puts the oldest request first", () => {
    const req = (min: number) => [{ id: `r${min}`, type: "request_bill" as const, payment_preference: "card" as const, created_at: ago(min) }];
    const sorted = sortFloor([table(1, { session, requests: req(1) }), table(2, { session, requests: req(5) })], NOW);
    expect(sorted.map((x) => x.table.number)).toEqual([2, 1]);
  });
});

describe("forgotten table", () => {
  it("flags a table where everything is served and booked", () => {
    const served = order({ status: "served" });
    expect(tableStatus(table(1, { session, orders: [served] }), NOW).closable).toBe(true);
    expect(tableStatus(table(1, { session, orders: [served, order({ status: "ready" })] }), NOW).closable).toBe(false);
    expect(tableStatus(table(1, { session, orders: [order({ status: "served", pos_booked_at: null })] }), NOW).closable).toBe(false);
    expect(tableStatus(table(1, { session }), NOW).closable).toBe(false);
  });
});

describe("POS warning", () => {
  it("warns after 10 minutes not booked", () => {
    expect(tableStatus(table(1, { session, orders: [order({ pos_booked_at: null, created_at: ago(10) })] }), NOW).unbookedOverdue).toBe(true);
    expect(tableStatus(table(1, { session, orders: [order({ pos_booked_at: null, created_at: ago(9) })] }), NOW).unbookedOverdue).toBe(false);
  });

  it("ignores cancelled orders", () => {
    const s = tableStatus(table(1, { session, orders: [order({ status: "cancelled", pos_booked_at: null, created_at: ago(30) })] }), NOW);
    expect(s.unbookedCount).toBe(0);
    expect(s.unbookedOverdue).toBe(false);
  });
});
