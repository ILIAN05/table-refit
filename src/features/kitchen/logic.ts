import type { OrderStatus, Station, Ticket } from "./api";

export type Urgency = "normal" | "warn" | "alert";

/** Orange from warnMinutes, red from alertMinutes. */
export function ticketUrgency(minutesWaiting: number, warnMinutes: number, alertMinutes: number): Urgency {
  if (minutesWaiting >= alertMinutes) return "alert";
  if (minutesWaiting >= warnMinutes) return "warn";
  return "normal";
}

export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "in_preparation",
  in_preparation: "ready",
  ready: "served",
};

export const PREVIOUS_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  in_preparation: "new",
  ready: "in_preparation",
};

export type StationFilter = "all" | Station;

/** Keep only items of the chosen station; drop tickets that end up empty. */
export function filterTickets(tickets: Ticket[], filter: StationFilter, stationOf: (menuItemId: string) => Station | undefined): Ticket[] {
  if (filter === "all") return tickets;
  return tickets
    .map((t) => ({ ...t, items: t.items.filter((i) => (stationOf(i.menu_item_id) ?? "kitchen") === filter) }))
    .filter((t) => t.items.length > 0);
}
