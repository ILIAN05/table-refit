import { supabase } from "@/integrations/supabase/client";
import type { PosPushStatus } from "@/features/pos/status";
import type { BookingRound } from "./types";

/**
 * Everything that still has to be entered in the till, for the whole restaurant at once.
 * Reads the tables directly (RLS already limits them to the user's own restaurant), so this
 * needs no new database function.
 *
 * Deliberately without prices: the order overview on a staff screen may not double as a bill
 * (GKS rules for ordering apps). The till stays the only place where amounts are calculated.
 */
export async function fetchBookingQueue(restaurantId: string): Promise<BookingRound[]> {
  // only visits that are still running: a closed visit never gets booked any more
  const { data: sessions, error: sessionError } = await supabase
    .from("table_sessions")
    .select("id")
    .eq("restaurant_id", restaurantId)
    .is("closed_at", null);
  if (sessionError) throw sessionError;
  if (!sessions.length) return [];

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, session_id, status, created_at, round_number, table_id, pos_push_status")
    .eq("restaurant_id", restaurantId)
    .in(
      "session_id",
      sessions.map((s) => s.id),
    )
    .eq("needs_confirmation", false)
    .is("pos_booked_at", null)
    .neq("status", "cancelled")
    .order("created_at");
  if (error) throw error;

  // orders on their way to a connected till are not the waiter's job, unless that gave up
  const manual = orders.filter((o) => !o.pos_push_status || o.pos_push_status === "failed");
  if (!manual.length) return [];

  const ids = manual.map((o) => o.id);
  const [items, tables] = await Promise.all([
    supabase
      .from("order_items")
      .select("id, order_id, name_snapshot, quantity, note, options, created_at")
      .in("order_id", ids)
      .order("created_at"),
    supabase.from("tables").select("id, number").eq("restaurant_id", restaurantId),
  ]);
  if (items.error) throw items.error;
  if (tables.error) throw tables.error;
  const tableNumber = new Map(tables.data.map((t) => [t.id, t.number]));

  return manual.map((o) => ({
    order_id: o.id,
    session_id: o.session_id,
    table_id: o.table_id,
    table_number: tableNumber.get(o.table_id) ?? 0,
    round_number: o.round_number,
    created_at: o.created_at,
    status: o.status,
    pos_push_status: o.pos_push_status as PosPushStatus | null,
    items: items.data
      .filter((i) => i.order_id === o.id)
      .map((i) => ({
        id: i.id,
        name: i.name_snapshot,
        quantity: i.quantity,
        note: i.note,
        options: Array.isArray(i.options)
          ? (i.options as { name?: string }[]).map((x) => x.name ?? "").filter(Boolean)
          : [],
      })),
  }));
}
