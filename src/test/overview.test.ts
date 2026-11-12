import { describe, expect, it } from "vitest";
import {
  attentionItems,
  minutesLabel,
  occupiedCount,
  todayStats,
} from "@/features/dashboard/overview-logic";
import type { FloorTable } from "@/features/staff/types";

const now = new Date("2026-11-12T20:00:00Z").getTime();
const ago = (min: number) => new Date(now - min * 60_000).toISOString();
const table = (n: number, extra: Partial<FloorTable> = {}): FloorTable => ({
  table_id: `t${n}`,
  number: n,
  area: null,
  session: null,
  requests: [],
  orders: [],
  ...extra,
});
const session = { id: "s", opened_at: ago(40), confirmed: true };

describe("Vandaag-overzicht", () => {
  it("counts today's orders without cancellations and averages preparation time", () => {
    const stats = todayStats([
      { created_at: ago(30), ready_at: ago(20), status: "served" },
      { created_at: ago(25), ready_at: ago(5), status: "ready" },
      { created_at: ago(10), ready_at: null, status: "new" },
      { created_at: ago(9), ready_at: null, status: "cancelled" },
    ]);
    expect(stats).toEqual({ orders: 3, avgPrepMinutes: 15 });
    expect(todayStats([]).avgPrepMinutes).toBeNull();
  });

  it("lists tables that need someone, bill and waiter first", () => {
    const tables = [
      table(1),
      table(2, {
        session,
        orders: [
          {
            id: "o",
            status: "ready",
            needs_confirmation: false,
            created_at: ago(12),
            ready_at: ago(3),
            pos_booked_at: ago(11),
          },
        ],
      }),
      table(4, {
        session,
        requests: [
          { id: "r", type: "request_bill", payment_preference: "card", created_at: ago(2) },
        ],
      }),
      table(9, {
        session,
        requests: [{ id: "q", type: "call_waiter", payment_preference: null, created_at: ago(1) }],
      }),
    ];
    const items = attentionItems(tables, now);
    expect(items.map((i) => i.number)).toEqual([4, 9, 2]);
    expect(items[0]).toMatchObject({
      what: "Vraagt de rekening · kaart",
      badge: "Rekening",
      urgent: true,
      minutes: 2,
    });
    expect(items[2]).toMatchObject({ what: "1 bestelling klaar om te serveren", urgent: false });
    expect(occupiedCount(tables)).toBe(3);
  });

  it("formats waiting time", () => {
    expect(minutesLabel(0)).toBe("zonet");
    expect(minutesLabel(12)).toBe("12 min geleden");
    expect(minutesLabel(75)).toBe("1 u 15 min geleden");
  });
});
