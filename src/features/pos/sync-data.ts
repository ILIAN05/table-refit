import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { PosMenuItem, PosStockItem } from "./connector";

/** Reads the data for menu/stock sync with the caller's own client, so RLS still applies. */

type Client = SupabaseClient<Database>;

export async function loadMenu(db: Client, restaurantId: string): Promise<PosMenuItem[]> {
  const [items, cats] = await Promise.all([
    db
      .from("menu_items")
      .select("id, name, price, available, sold_out, category_id")
      .eq("restaurant_id", restaurantId)
      .is("archived_at", null),
    db.from("menu_categories").select("id, name").eq("restaurant_id", restaurantId),
  ]);
  if (items.error || cats.error) throw new Error("Menu kon niet gelezen worden");
  const catName = new Map((cats.data ?? []).map((c) => [c.id, c.name]));
  return (items.data ?? []).map((i) => ({
    id: i.id,
    name: i.name,
    price: Number(i.price),
    available: i.available && !i.sold_out,
    category: catName.get(i.category_id) ?? "",
  }));
}

export async function loadStock(db: Client, restaurantId: string): Promise<PosStockItem[]> {
  const { data, error } = await db
    .from("inventory_items")
    .select("id, name, unit, current_stock")
    .eq("restaurant_id", restaurantId)
    .is("archived_at", null);
  if (error) throw new Error("Voorraad kon niet gelezen worden");
  return (data ?? []).map((i) => ({ ...i, current_stock: Number(i.current_stock) }));
}
