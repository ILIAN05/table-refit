import type { BookingRound, BookingTable } from "./types";

const t = (iso: string) => new Date(iso).getTime();

/**
 * The rounds the waiter still has to type into the till, grouped per table.
 * Tables with the oldest waiting round come first, so a forgotten table floats to the top.
 */
export function groupBookings(rounds: BookingRound[]): BookingTable[] {
  const byTable = new Map<string, BookingTable>();
  for (const round of rounds) {
    const table = byTable.get(round.table_id);
    if (table) table.rounds.push(round);
    else
      byTable.set(round.table_id, {
        table_id: round.table_id,
        number: round.table_number,
        rounds: [round],
      });
  }
  const tables = [...byTable.values()];
  for (const table of tables) {
    table.rounds.sort(
      (a, b) => t(a.created_at) - t(b.created_at) || a.round_number - b.round_number,
    );
  }
  return tables.sort(
    (a, b) => t(a.rounds[0]!.created_at) - t(b.rounds[0]!.created_at) || a.number - b.number,
  );
}

export function bookingCount(tables: BookingTable[]) {
  return tables.reduce((n, table) => n + table.rounds.length, 0);
}
