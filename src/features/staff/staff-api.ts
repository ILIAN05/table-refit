import { supabase } from "@/integrations/supabase/client";
import { getSessionUser } from "@/lib/auth";
import { chooseRestaurant, uniqueRestaurants } from "@/lib/restaurant-choice";
import { StaffError } from "./texts";
import type { FloorTable, MemberRole, StaffAccess, StaffOrderLine, TableDetail } from "./types";

export const STAFF_ROLES: MemberRole[] = ["waiter", "manager", "owner"];
export const STAFF_RESTAURANT_KEY = "tablerefit:staff:restaurant";

type RpcError = { message: string; details?: string | null } | null;
function unwrap<T>(data: unknown, error: RpcError): T {
  if (error) throw new StaffError(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN", error.details ?? null);
  return data as T;
}

/** Staff access (waiter/manager/owner), "kitchen" if the user only has kitchen, or null. */
export async function getStaffAccess(): Promise<StaffAccess | "kitchen" | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("restaurant_members")
    .select("restaurant_id, role, restaurants(name)")
    .eq("user_id", user.id);
  if (error || !data?.length) return null;
  const staffRows = data.filter((m) => STAFF_ROLES.includes(m.role));
  const choices = uniqueRestaurants(staffRows);
  const chosen = chooseRestaurant(choices, STAFF_RESTAURANT_KEY);
  if (chosen) {
    const row = staffRows.find((m) => m.restaurant_id === chosen.id)!;
    return { restaurantId: chosen.id, role: row.role, choices };
  }
  return data.some((m) => m.role === "kitchen") ? "kitchen" : null;
}

export async function fetchFloor(restaurantId: string) {
  const { data, error } = await supabase.rpc("get_staff_floor", { p_restaurant_id: restaurantId });
  return unwrap<FloorTable[]>(data, error);
}

export async function fetchTableDetail(tableId: string) {
  const { data, error } = await supabase.rpc("get_staff_table_detail", { p_table_id: tableId });
  return unwrap<TableDetail>(data, error);
}

export async function markServed(orderId: string) {
  const { error } = await supabase.rpc("set_order_status", { p_order_id: orderId, p_status: "served" });
  unwrap(null, error);
}

export async function rejectOrder(orderId: string, reason: string) {
  const { error } = await supabase.rpc("set_order_status", { p_order_id: orderId, p_status: "cancelled", p_cancel_reason: reason });
  unwrap(null, error);
}

export async function handleRequest(requestId: string) {
  const { error } = await supabase.rpc("handle_service_request", { p_request_id: requestId });
  unwrap(null, error);
}

export async function confirmSession(sessionId: string) {
  const { error } = await supabase.rpc("confirm_session", { p_session_id: sessionId });
  unwrap(null, error);
}

export async function setPosBooked(orderId: string, booked: boolean) {
  const { error } = booked
    ? await supabase.rpc("mark_pos_booked", { p_order_id: orderId })
    : await supabase.rpc("unmark_pos_booked", { p_order_id: orderId });
  unwrap(null, error);
}

export async function closeTable(sessionId: string, confirmUnbooked: boolean) {
  const { error } = await supabase.rpc("close_table_session", { p_session_id: sessionId, p_confirm_unbooked: confirmUnbooked });
  unwrap(null, error);
}

export async function staffPlaceOrder(tableId: string, lines: StaffOrderLine[], clientRequestId: string) {
  const items = lines.map((l) => ({ menu_item_id: l.menuItemId, quantity: l.quantity, note: l.note || null, option_ids: l.optionIds }));
  const { data, error } = await supabase.rpc("staff_place_order", { p_table_id: tableId, p_items: items, p_client_request_id: clientRequestId });
  return unwrap<{ order_id: string; round_number: number }>(data, error);
}

/** Realtime: any change to orders, requests or sessions of this restaurant. */
export function subscribeToFloor(restaurantId: string, onChange: () => void, onStatus?: (subscribed: boolean) => void) {
  const filter = `restaurant_id=eq.${restaurantId}`;
  let hasConnected = false;
  const channel = supabase
    .channel(`staff-${restaurantId}-${Math.random().toString(36).slice(2)}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "service_requests", filter }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "table_sessions", filter }, onChange)
    .subscribe((status) => {
      const ok = status === "SUBSCRIBED";
      onStatus?.(ok);
      if (ok) {
        if (hasConnected) onChange();
        hasConnected = true;
      }
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
