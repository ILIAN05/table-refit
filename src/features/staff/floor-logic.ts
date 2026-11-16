import { needsPosAttention, posState } from "@/features/pos/status";
import type { FloorOrder, FloorTable } from "./types";

export const POS_WARNING_MINUTES = 10;

export type TableStatus = {
  free: boolean;
  callWaiter: boolean;
  bill: { payment: "cash" | "card" | null } | null;
  readyCount: number;
  awaitingConfirmation: boolean;
  unbookedCount: number;
  unbookedOverdue: boolean;
  /** Orders that did not reach the POS automatically (failed or retrying). */
  posProblemCount: number;
  /** Everything served and booked, nothing open: the waiter probably forgot to close the table. */
  closable: boolean;
  group: number; // 0 = most urgent
  sortTime: number;
};

const t = (iso: string) => new Date(iso).getTime();
const oldest = (values: number[]) => (values.length ? Math.min(...values) : Infinity);

export function isUnbooked(o: Pick<FloorOrder, "status" | "pos_booked_at">) {
  return o.status !== "cancelled" && o.pos_booked_at === null;
}

export function posProblems(orders: FloorOrder[]) {
  return orders.filter((o) => needsPosAttention(posState(o))).length;
}

export function tableStatus(table: FloorTable, now: number): TableStatus {
  const bill = table.requests.find((r) => r.type === "request_bill");
  const ready = table.orders.filter((o) => o.status === "ready" && !o.needs_confirmation);
  const waiting = table.orders.filter((o) => o.needs_confirmation && o.status !== "cancelled");
  const unbooked = table.orders.filter(isUnbooked);
  const overdue = unbooked.some((o) => now - t(o.created_at) >= POS_WARNING_MINUTES * 60_000);

  const active = table.orders.filter((o) => o.status !== "cancelled");
  const closable =
    !!table.session && !table.requests.length && active.length > 0 && !unbooked.length &&
    active.every((o) => o.status === "served");

  let group = 5;
  let sortTime = table.number;
  if (table.requests.length) { group = 0; sortTime = oldest(table.requests.map((r) => t(r.created_at))); }
  else if (ready.length) { group = 1; sortTime = oldest(ready.map((o) => t(o.ready_at ?? o.created_at))); }
  else if (waiting.length) { group = 2; sortTime = oldest(waiting.map((o) => t(o.created_at))); }
  else if (unbooked.length) { group = 3; sortTime = oldest(unbooked.map((o) => t(o.created_at))); }
  else if (table.session) { group = 4; sortTime = t(table.session.opened_at); }

  return {
    free: !table.session,
    callWaiter: table.requests.some((r) => r.type === "call_waiter"),
    bill: bill ? { payment: bill.payment_preference } : null,
    readyCount: ready.length,
    awaitingConfirmation: waiting.length > 0,
    unbookedCount: unbooked.length,
    unbookedOverdue: overdue,
    posProblemCount: posProblems(table.orders),
    closable,
    group,
    sortTime,
  };
}

/** Most urgent first; oldest first within a group; free tables by number. */
export function sortFloor(tables: FloorTable[], now: number) {
  return tables
    .map((table) => ({ table, status: tableStatus(table, now) }))
    .sort((a, b) => a.status.group - b.status.group || a.status.sortTime - b.status.sortTime || a.table.number - b.table.number);
}

/** A guest order that just arrived and still needs the waiter: confirm it, or book it in the (manual) POS. */
function needsWaiter(o: FloorOrder) {
  if (o.status !== "new") return false;
  return o.needs_confirmation || (o.pos_booked_at === null && !o.pos_push_status);
}

/** Ids that should trigger an alert: open requests, newly arrived orders and ready orders. */
export function alertIds(tables: FloorTable[]) {
  const ids: string[] = [];
  for (const table of tables) {
    table.requests.forEach((r) => ids.push(`r:${r.id}`));
    table.orders.filter(needsWaiter).forEach((o) => ids.push(`n:${o.id}`));
    table.orders.filter((o) => o.status === "ready").forEach((o) => ids.push(`o:${o.id}`));
  }
  return ids;
}
