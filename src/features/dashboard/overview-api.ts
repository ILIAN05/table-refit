import { supabase } from "@/integrations/supabase/client";
import { setOrderingEnabled } from "@/features/kitchen/api";
import { startOfToday, type TodayOrder } from "./overview-logic";

/** Today's orders of this restaurant (members may read them through RLS). */
export async function fetchTodayOrders(restaurantId: string): Promise<TodayOrder[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("created_at, ready_at, status")
    .eq("restaurant_id", restaurantId)
    .gte("created_at", startOfToday().toISOString())
    .limit(2000);
  if (error) throw new Error("UNKNOWN");
  return data ?? [];
}

export const setOrdering = (restaurantId: string, enabled: boolean) =>
  setOrderingEnabled(restaurantId, enabled);
