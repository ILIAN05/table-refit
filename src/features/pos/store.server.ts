import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Json } from "@/integrations/supabase/types";
import type { PosOrder } from "./connector";
import type { PosConnection, PosStore, SyncLogEntry } from "./runner";

/** Server-only database access for the POS runner (service role, bypasses RLS). */

function check(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export const posStore: PosStore = {
  async claim(restaurantId, limit) {
    const { data, error } = await supabaseAdmin.rpc("claim_pos_orders", {
      p_restaurant_id: restaurantId,
      p_limit: limit,
    });
    check(error);
    const result = (data ?? {}) as { connection?: PosConnection | null; orders?: PosOrder[] };
    return { connection: result.connection ?? null, orders: result.orders ?? [] };
  },

  async log(entry: SyncLogEntry) {
    const { error } = await supabaseAdmin.from("pos_sync_log").insert({
      ...entry,
      payload: entry.payload as Json,
      response: entry.response as Json,
    });
    check(error);
  },

  async markSent(orderId) {
    const now = new Date().toISOString();
    const { error } = await supabaseAdmin
      .from("orders")
      .update({ pos_push_status: "sent", pos_last_error: null, pos_next_attempt_at: null })
      .eq("id", orderId);
    check(error);
    // a successful push means the order is in the POS: also mark it as booked
    const { error: e2 } = await supabaseAdmin
      .from("orders")
      .update({ pos_booked_at: now })
      .eq("id", orderId)
      .is("pos_booked_at", null);
    check(e2);
  },

  async markRetry(orderId, nextAttemptAt, error) {
    const { error: e } = await supabaseAdmin
      .from("orders")
      .update({
        pos_push_status: "pending",
        pos_next_attempt_at: nextAttemptAt.toISOString(),
        pos_last_error: error,
      })
      .eq("id", orderId);
    check(e);
  },

  async markFailed(orderId, error) {
    const { error: e } = await supabaseAdmin
      .from("orders")
      .update({ pos_push_status: "failed", pos_next_attempt_at: null, pos_last_error: error })
      .eq("id", orderId);
    check(e);
  },
};

/** Puts a failed (or stuck) order back in the queue with a fresh set of attempts. */
export async function requeueOrder(orderId: string) {
  const { error } = await supabaseAdmin
    .from("orders")
    .update({
      pos_push_status: "pending",
      pos_push_attempts: 0,
      pos_next_attempt_at: new Date().toISOString(),
      pos_last_error: null,
    })
    .eq("id", orderId)
    .in("pos_push_status", ["failed", "pending"]);
  check(error);
}

export async function logSync(entry: SyncLogEntry) {
  await posStore.log(entry);
}

export async function activeConnection(restaurantId: string): Promise<PosConnection | null> {
  const { data, error } = await supabaseAdmin
    .from("pos_connections")
    .select("id, provider, config, status")
    .eq("restaurant_id", restaurantId)
    .maybeSingle();
  check(error);
  if (!data || data.status !== "active") return null;
  return { ...data, config: (data.config ?? {}) as Record<string, unknown> };
}
