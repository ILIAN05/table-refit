import { supabase } from "@/integrations/supabase/client";
import {
  listPosProviders,
  processPosQueue,
  retryPosOrder,
  savePosConnection,
  syncPos,
} from "./pos.functions";

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

export type PosConnectionRecord = {
  provider: string;
  config: Record<string, unknown>;
  status: string;
};
export type SyncLogRow = {
  id: string;
  order_id: string | null;
  action: string;
  success: boolean;
  attempt: number;
  error: string | null;
  created_at: string;
};

/** Owners and managers only (RLS); returns null when the restaurant has no connection yet. */
export async function fetchPosConnection(
  restaurantId: string,
): Promise<PosConnectionRecord | null> {
  const { data, error } = await supabase
    .from("pos_connections")
    .select("provider, config, status")
    .eq("restaurant_id", restaurantId)
    .maybeSingle();
  check(error);
  return data ? { ...data, config: (data.config ?? {}) as Record<string, unknown> } : null;
}

export async function fetchSyncLog(restaurantId: string): Promise<SyncLogRow[]> {
  const { data, error } = await supabase
    .from("pos_sync_log")
    .select("id, order_id, action, success, attempt, error, created_at")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false })
    .limit(50);
  check(error);
  return data ?? [];
}

export const fetchProviders = () => listPosProviders();

export const runQueue = (restaurantId: string) => processPosQueue({ data: { restaurantId } });

export const retryOrder = (orderId: string) => retryPosOrder({ data: { orderId } });

export const saveConnection = (v: {
  restaurantId: string;
  provider: string;
  active: boolean;
  config: unknown;
}) => savePosConnection({ data: v });

export async function syncNow(restaurantId: string, what: "menu" | "stock") {
  const result = await syncPos({ data: { restaurantId, what } });
  if (!result.ok) throw new Error(result.error);
}
