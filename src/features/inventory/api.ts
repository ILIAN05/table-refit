import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type {
  InventoryData,
  InventoryItemDraft,
  RecipeLine,
  StockMovement,
  StockReason,
} from "./types";

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

export async function fetchInventory(restaurantId: string): Promise<InventoryData> {
  const [items, lines, dishes, cats] = await Promise.all([
    supabase
      .from("inventory_items")
      .select("id, name, unit, current_stock, low_stock_threshold, archived_at")
      .eq("restaurant_id", restaurantId),
    supabase
      .from("recipe_lines")
      .select("menu_item_id, inventory_item_id, quantity_per_portion")
      .eq("restaurant_id", restaurantId),
    supabase
      .from("menu_items")
      .select("id, name, category_id, sort_order, sold_out")
      .eq("restaurant_id", restaurantId)
      .is("archived_at", null),
    supabase
      .from("menu_categories")
      .select("id, name, sort_order")
      .eq("restaurant_id", restaurantId),
  ]);
  check(items.error);
  check(lines.error);
  check(dishes.error);
  check(cats.error);
  const catById = new Map((cats.data ?? []).map((c) => [c.id, c]));
  return {
    items: (items.data ?? []).map((i) => ({
      ...i,
      current_stock: Number(i.current_stock),
      low_stock_threshold: Number(i.low_stock_threshold),
    })),
    lines: (lines.data ?? []).map((l) => ({
      ...l,
      quantity_per_portion: Number(l.quantity_per_portion),
    })),
    dishes: (dishes.data ?? []).map((d) => {
      const c = catById.get(d.category_id);
      return {
        id: d.id,
        name: d.name,
        category: c?.name ?? "",
        category_sort: c?.sort_order ?? 0,
        sort_order: d.sort_order,
        sold_out: d.sold_out,
      };
    }),
  };
}

export async function fetchMovements(
  restaurantId: string,
  itemId: string | null,
): Promise<StockMovement[]> {
  let q = supabase
    .from("stock_movements")
    .select("id, inventory_item_id, delta, reason, note, order_id, created_at")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false })
    .limit(200);
  if (itemId) q = q.eq("inventory_item_id", itemId);
  const { data, error } = await q;
  check(error);
  return (data ?? []).map((m) => ({
    ...m,
    delta: Number(m.delta),
    reason: m.reason as StockReason,
  }));
}

/** Fresh stock level of one item, read right before booking a count. */
export async function fetchCurrentStock(itemId: string): Promise<number> {
  const { data, error } = await supabase
    .from("inventory_items")
    .select("current_stock")
    .eq("id", itemId)
    .single();
  check(error);
  return Number(data!.current_stock);
}

export async function saveInventoryItem(
  restaurantId: string,
  id: string | null,
  draft: InventoryItemDraft,
) {
  const { data, error } = await supabase.rpc("save_inventory_item", {
    p_restaurant_id: restaurantId,
    p_id: id as string,
    p_data: draft as unknown as Json,
  });
  check(error);
  return data as string;
}

export async function archiveInventoryItem(id: string, archived: boolean) {
  const { error } = await supabase.rpc("archive_inventory_item", {
    p_id: id,
    p_archived: archived,
  });
  check(error);
}

export async function setRecipeLines(
  menuItemId: string,
  lines: Omit<RecipeLine, "menu_item_id">[],
) {
  const { error } = await supabase.rpc("set_recipe_lines", {
    p_menu_item_id: menuItemId,
    p_lines: lines as unknown as Json,
  });
  check(error);
}

export async function recordStockMovement(
  itemId: string,
  delta: number,
  reason: "delivery" | "manual_correction",
  note: string | null,
) {
  const { error } = await supabase.rpc("record_stock_movement", {
    p_inventory_item_id: itemId,
    p_delta: delta,
    p_reason: reason,
    p_note: note as string,
  });
  check(error);
}
