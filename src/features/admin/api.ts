import { supabase } from "@/integrations/supabase/client";
import { getSessionUser } from "@/lib/auth";
import { createRestaurantWithOwner } from "./admin.functions";

export type AccountStatus = "trial" | "active" | "suspended";

export type AdminRestaurant = {
  id: string;
  name: string;
  is_demo: boolean;
  account_status: AccountStatus;
  created_at: string;
  owner_emails: string[];
  active_table_count: number;
  orders_last_30_days: number;
};

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

/** True when the signed-in user belongs to the Table ReFit team. */
export async function isPlatformAdmin(): Promise<boolean> {
  if (!(await getSessionUser())) return false;
  const { data, error } = await supabase.rpc("is_platform_admin");
  return !error && data === true;
}

export async function fetchAdminRestaurants(): Promise<AdminRestaurant[]> {
  const { data, error } = await supabase.rpc("admin_list_restaurants");
  check(error);
  return (data ?? []) as unknown as AdminRestaurant[];
}

export async function setAccountStatus(restaurantId: string, status: AccountStatus) {
  const { error } = await supabase.rpc("admin_set_account_status", {
    p_restaurant_id: restaurantId,
    p_status: status,
  });
  check(error);
}

export const createRestaurant = (name: string, ownerEmail: string) =>
  createRestaurantWithOwner({ data: { name, ownerEmail } });

export type AdminTable = { id: string; number: number; area: string | null; qr_token: string };

/** Active tables of one restaurant, for the engraving files (platform admins only). */
export async function fetchAdminTables(restaurantId: string): Promise<AdminTable[]> {
  const { data, error } = await supabase.rpc("admin_list_tables", {
    p_restaurant_id: restaurantId,
  });
  check(error);
  return (data ?? []) as AdminTable[];
}
