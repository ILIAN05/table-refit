import { describe, expect, it } from "vitest";
import { bookingCount, groupBookings } from "@/features/staff/booking-logic";
import type { BookingRound } from "@/features/staff/types";

const NOW = new Date("2026-11-17T18:00:00Z").getTime();
const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
const round = (p: Partial<BookingRound>): BookingRound => ({
  order_id: Math.random().toString(),
  session_id: "s1",
  table_id: "t1",
  table_number: 1,
  round_number: 1,
  created_at: ago(1),
  status: "new",
  items: [],
  ...p,
});

describe("booking queue grouping", () => {
  it("groups rounds per table and puts the longest waiting table first", () => {
    const tables = groupBookings([
      round({ order_id: "a", table_id: "t2", table_number: 2, created_at: ago(2) }),
      round({ order_id: "b", table_id: "t1", table_number: 1, created_at: ago(20) }),
      round({
        order_id: "c",
        table_id: "t1",
        table_number: 1,
        round_number: 2,
        created_at: ago(5),
      }),
    ]);
    expect(tables.map((t) => t.number)).toEqual([1, 2]);
    expect(tables[0]!.rounds.map((r) => r.order_id)).toEqual(["b", "c"]);
    expect(bookingCount(tables)).toBe(3);
  });

  it("returns nothing when there is nothing to book", () => {
    expect(groupBookings([])).toEqual([]);
    expect(bookingCount([])).toBe(0);
  });
});
