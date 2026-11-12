import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { AccountStatus, DashboardRestaurant, DashboardTable, OpeningHours, RestaurantRecord, RestaurantSettings } from "./types";

export const MEDIA_BUCKET = "restaurant-media";
const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

/** "staff" / "kitchen" when the user has no dashboard role but another role, null when signed out or no role. */
export async function getDashboardAccess(): Promise<DashboardRestaurant[] | "staff" | "kitchen" | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data, error } = await supabase.rpc("get_my_dashboard_restaurants");
  check(error);
  const list = (data ?? []) as DashboardRestaurant[];
  if (list.length) return list;
  const { data: roles } = await supabase.from("restaurant_members").select("role").eq("user_id", u.user.id);
  if (roles?.some((r) => r.role === "waiter")) return "staff";
  if (roles?.some((r) => r.role === "kitchen")) return "kitchen";
  return null;
}

export async function fetchRestaurant(id: string): Promise<RestaurantRecord> {
  const { data, error } = await supabase
    .from("restaurants")
    .select("id, name, logo_url, opening_hours, ordering_enabled, kitchen_warn_minutes, kitchen_alert_minutes, max_qty_per_line, max_lines_per_order, require_first_order_confirmation, is_demo, brand_color, account_status")
    .eq("id", id)
    .single();
  check(error);
  return {
    ...data!,
    opening_hours: (data!.opening_hours ?? {}) as OpeningHours,
    account_status: data!.account_status as AccountStatus,
  };
}

export async function saveSettings(restaurantId: string, settings: RestaurantSettings) {
  const { error } = await supabase.rpc("update_restaurant_settings", {
    p_restaurant_id: restaurantId,
    p_settings: settings as unknown as Json,
  });
  check(error);
}

export async function uploadLogo(restaurantId: string, file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext || file.size > MAX_IMAGE_BYTES) throw new Error("UPLOAD_FAILED");
  const path = `${restaurantId}/logo/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type });
  if (error) throw new Error("UPLOAD_FAILED");
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Removes a previously uploaded file of this bucket (ignores foreign URLs). */
export async function removeMedia(url: string) {
  const marker = `/${MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i < 0) return;
  await supabase.storage.from(MEDIA_BUCKET).remove([url.slice(i + marker.length)]);
}

export async function fetchTables(restaurantId: string): Promise<DashboardTable[]> {
  const [tables, sessions] = await Promise.all([
    supabase.from("tables").select("id, number, area, active, qr_token").eq("restaurant_id", restaurantId).order("number"),
    supabase.from("table_sessions").select("table_id").eq("restaurant_id", restaurantId).is("closed_at", null),
  ]);
  check(tables.error);
  check(sessions.error);
  const open = new Set((sessions.data ?? []).map((s) => s.table_id));
  return (tables.data ?? []).map((t) => ({ ...t, has_open_visit: open.has(t.id) }));
}

export async function createTable(restaurantId: string, number: number, area: string) {
  const { error } = await supabase.rpc("create_table", { p_restaurant_id: restaurantId, p_number: number, p_area: area });
  check(error);
}

export async function updateTable(tableId: string, number: number, area: string) {
  const { error } = await supabase.rpc("update_table", { p_table_id: tableId, p_number: number, p_area: area });
  check(error);
}

export async function setTableActive(tableId: string, active: boolean) {
  const { error } = await supabase.rpc("set_table_active", { p_table_id: tableId, p_active: active });
  check(error);
}

export async function deleteTable(tableId: string) {
  const { error } = await supabase.rpc("delete_table", { p_table_id: tableId });
  check(error);
}

export async function regenerateToken(tableId: string) {
  const { error } = await supabase.rpc("regenerate_table_token", { p_table_id: tableId });
  check(error);
}
