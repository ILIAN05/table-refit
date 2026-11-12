import { tableStatus } from "@/features/staff/floor-logic";
import type { FloorTable } from "@/features/staff/types";

/** Pure helpers for the "Vandaag" page. */

export type TodayOrder = { created_at: string; ready_at: string | null; status: string };

export type TodayStats = { orders: number; avgPrepMinutes: number | null };

export function startOfToday(now = new Date()): Date {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function todayStats(orders: TodayOrder[]): TodayStats {
  const counted = orders.filter((o) => o.status !== "cancelled");
  const prep = counted
    .filter((o) => o.ready_at)
    .map((o) => (new Date(o.ready_at!).getTime() - new Date(o.created_at).getTime()) / 60_000)
    .filter((m) => m >= 0);
  return {
    orders: counted.length,
    avgPrepMinutes: prep.length ? Math.round(prep.reduce((a, b) => a + b, 0) / prep.length) : null,
  };
}

export type AttentionItem = {
  tableId: string;
  number: number;
  what: string;
  badge: string;
  urgent: boolean;
  minutes: number;
};

const PAYMENT = { cash: " · contant", card: " · kaart" } as const;

/** Tables that need someone now, most urgent first (same order as the staff view). */
export function attentionItems(tables: FloorTable[], now: number): AttentionItem[] {
  const items: (AttentionItem & { group: number; at: number })[] = [];
  for (const table of tables) {
    const s = tableStatus(table, now);
    const base = { tableId: table.table_id, number: table.number, group: s.group, at: s.sortTime };
    const minutes = Math.max(0, Math.floor((now - s.sortTime) / 60_000));
    if (s.bill)
      items.push({
        ...base,
        minutes,
        what: `Vraagt de rekening${s.bill.payment ? PAYMENT[s.bill.payment] : ""}`,
        badge: "Rekening",
        urgent: true,
      });
    else if (s.callWaiter)
      items.push({ ...base, minutes, what: "Ober geroepen", badge: "Ober", urgent: true });
    else if (s.readyCount)
      items.push({
        ...base,
        minutes,
        what: `${s.readyCount} ${s.readyCount === 1 ? "bestelling" : "bestellingen"} klaar om te serveren`,
        badge: "Klaar",
        urgent: false,
      });
    else if (s.awaitingConfirmation)
      items.push({
        ...base,
        minutes,
        what: "Eerste bestelling bevestigen",
        badge: "Bevestigen",
        urgent: true,
      });
    else if (s.unbookedOverdue)
      items.push({
        ...base,
        minutes,
        what: "Nog in te boeken in de kassa",
        badge: "Kassa",
        urgent: false,
      });
  }
  return items
    .sort((a, b) => a.group - b.group || a.at - b.at || a.number - b.number)
    .map(({ group: _g, at: _a, ...item }) => item);
}

export function occupiedCount(tables: FloorTable[]): number {
  return tables.filter((t) => t.session).length;
}

export function minutesLabel(minutes: number): string {
  if (minutes < 1) return "zonet";
  if (minutes < 60) return `${minutes} min geleden`;
  return `${Math.floor(minutes / 60)} u ${minutes % 60} min geleden`;
}
