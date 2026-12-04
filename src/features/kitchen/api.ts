import { supabase } from "@/integrations/supabase/client";
import { getSessionUser } from "@/lib/auth";
import type { Database } from "@/integrations/supabase/types";
import { chooseRestaurant, uniqueRestaurants, type RestaurantChoice } from "@/lib/restaurant-choice";

export type MemberRole = Database["public"]["Enums"]["member_role"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type Station = Database["public"]["Enums"]["station"];

export const KITCHEN_ROLES: MemberRole[] = ["kitchen", "manager", "owner"];

export type KitchenAccess = { restaurantId: string; role: MemberRole; choices: RestaurantChoice[] };
export const KITCHEN_RESTAURANT_KEY = "tablerefit:kitchen:restaurant";

/** The restaurant chosen on this device (or the first one) where the user may use the kitchen, or null. */
export async function getKitchenAccess(preferredRestaurantId?: string): Promise<KitchenAccess | null> {
  const user = await getSessionUser();
  if (!user) return null;
  const { data, error } = await supabase
    .from("restaurant_members")
    .select("restaurant_id, role, restaurants(name)")
    .eq("user_id", user.id)
    .in("role", KITCHEN_ROLES);
  if (error || !data?.length) return null;
  const choices = uniqueRestaurants(data);
  const pinned = preferredRestaurantId
    ? choices.find((c) => c.id === preferredRestaurantId)
    : undefined;
  if (preferredRestaurantId && !pinned) return null;
  const chosen = pinned ?? chooseRestaurant(choices, KITCHEN_RESTAURANT_KEY);
  if (!chosen) return null;
  const row = data.find((m) => m.restaurant_id === chosen.id);
  if (!row) return null;
  return { restaurantId: chosen.id, role: row.role, choices: pinned ? [pinned] : choices };
}

export type KitchenRestaurant = {
  id: string;
  name: string;
  ordering_enabled: boolean;
  kitchen_warn_minutes: number;
  kitchen_alert_minutes: number;
};

export async function fetchRestaurant(id: string): Promise<KitchenRestaurant> {
  const { data, error } = await supabase
    .from("restaurants")
    .select("id, name, ordering_enabled, kitchen_warn_minutes, kitchen_alert_minutes")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export type KitchenMenuItem = { id: string; name: string; available: boolean; sold_out: boolean; station: Station; category: string; sort: number };

export async function fetchMenuItems(restaurantId: string): Promise<KitchenMenuItem[]> {
  const [items, cats] = await Promise.all([
    supabase.from("menu_items").select("id, name, available, sold_out, category_id, sort_order").eq("restaurant_id", restaurantId).is("archived_at", null),
    supabase.from("menu_categories").select("id, name, station, sort_order").eq("restaurant_id", restaurantId),
  ]);
  if (items.error) throw items.error;
  if (cats.error) throw cats.error;
  const byId = new Map(cats.data.map((c) => [c.id, c]));
  return items.data
    .map((i) => {
      const c = byId.get(i.category_id);
      return { id: i.id, name: i.name, available: i.available, sold_out: i.sold_out, station: c?.station ?? "kitchen", category: c?.name ?? "", sort: (c?.sort_order ?? 0) * 1000 + i.sort_order };
    })
    .sort((a, b) => a.sort - b.sort);
}

export type TicketItem = { id: string; menu_item_id: string; name: string; quantity: number; note: string | null; options: string[] };
export type Ticket = { id: string; status: OrderStatus; created_at: string; round_number: number; table_number: number; items: TicketItem[] };

export async function fetchActiveTickets(restaurantId: string): Promise<Ticket[]> {
  const { data: sessions, error: sessionsError } = await supabase
    .from("table_sessions")
    .select("id")
    .eq("restaurant_id", restaurantId)
    .is("closed_at", null);
  if (sessionsError) throw sessionsError;
  if (!sessions.length) return [];

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, status, created_at, round_number, table_id")
    .eq("restaurant_id", restaurantId)
    .in("session_id", sessions.map((s) => s.id))
    .eq("needs_confirmation", false)
    .in("status", ["new", "in_preparation", "ready"])
    .order("created_at");
  if (error) throw error;
  if (!orders.length) return [];
  const ids = orders.map((o) => o.id);
  const [items, tables] = await Promise.all([
    supabase.from("order_items").select("id, order_id, menu_item_id, name_snapshot, quantity, note, options, created_at").in("order_id", ids).order("created_at"),
    supabase.from("tables").select("id, number").eq("restaurant_id", restaurantId),
  ]);
  if (items.error) throw items.error;
  if (tables.error) throw tables.error;
  const tableNo = new Map(tables.data.map((t) => [t.id, t.number]));
  return orders.map((o) => ({
    id: o.id,
    status: o.status,
    created_at: o.created_at,
    round_number: o.round_number,
    table_number: tableNo.get(o.table_id) ?? 0,
    items: items.data
      .filter((i) => i.order_id === o.id)
      .map((i) => ({
        id: i.id,
        menu_item_id: i.menu_item_id,
        name: i.name_snapshot,
        quantity: i.quantity,
        note: i.note,
        options: Array.isArray(i.options) ? (i.options as { name?: string }[]).map((x) => x.name ?? "").filter(Boolean) : [],
      })),
  }));
}

function rpcError(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function setOrderStatus(orderId: string, status: OrderStatus, cancelReason?: string) {
  const { error } = await supabase.rpc("set_order_status", {
    p_order_id: orderId,
    p_status: status,
    ...(cancelReason ? { p_cancel_reason: cancelReason } : {}),
  });
  rpcError(error);
}

export async function setOrderingEnabled(restaurantId: string, enabled: boolean) {
  const { error } = await supabase.rpc("set_ordering_enabled", { p_restaurant_id: restaurantId, p_enabled: enabled });
  rpcError(error);
}

export async function setItemAvailability(menuItemId: string, available: boolean) {
  const { error } = await supabase.rpc("set_item_availability", { p_menu_item_id: menuItemId, p_available: available });
  rpcError(error);
}

export async function joinDemoRestaurant() {
  const { error } = await supabase.rpc("join_demo_restaurant");
  rpcError(error);
}

/** Subscribe to changes for this restaurant; returns an unsubscribe function. */
export function subscribeToKitchen(restaurantId: string, onChange: (table: string) => void, onStatus?: (subscribed: boolean) => void) {
  const filter = `restaurant_id=eq.${restaurantId}`;
  let hasConnected = false;
  const channel = supabase
    .channel(`kitchen-${restaurantId}-${Math.random().toString(36).slice(2)}`)
    .on("postgres_changes", { event: "*", schema: "public", table: "orders", filter }, () => onChange("orders"))
    .on("postgres_changes", { event: "*", schema: "public", table: "order_items", filter }, () => onChange("orders"))
    .on("postgres_changes", { event: "*", schema: "public", table: "table_sessions", filter }, () => onChange("orders"))
    .on("postgres_changes", { event: "*", schema: "public", table: "menu_items", filter }, () => onChange("menu"))
    .on("postgres_changes", { event: "*", schema: "public", table: "restaurants", filter: `id=eq.${restaurantId}` }, () => onChange("restaurant"))
    .subscribe((status) => {
      const ok = status === "SUBSCRIBED";
      onStatus?.(ok);
      if (ok) {
        if (hasConnected) onChange("all");
        hasConnected = true;
      }
    });
  return () => {
    void supabase.removeChannel(channel);
  };
}
