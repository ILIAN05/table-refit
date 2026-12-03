import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { MAX_IMAGE_BYTES, MEDIA_BUCKET, removeMedia } from "./api";
import type { ImportCategoryDraft } from "./menu-import";
import type { CategoryDraft, ItemDraft, MenuCategory, MenuItem, MenuOption } from "./menu-types";

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

export async function fetchMenu(restaurantId: string): Promise<{ categories: MenuCategory[]; items: MenuItem[] }> {
  const [cats, items, opts] = await Promise.all([
    supabase.from("menu_categories").select("id, name, name_fr, name_en, station, active, sort_order").eq("restaurant_id", restaurantId).order("sort_order"),
    supabase.from("menu_items")
      .select("id, category_id, name, name_fr, name_en, description, description_fr, description_en, price, image_url, allergens, available, sold_out, sort_order, archived_at")
      .eq("restaurant_id", restaurantId).order("sort_order"),
    supabase.from("menu_item_options")
      .select("id, menu_item_id, group_name, group_name_fr, group_name_en, name, name_fr, name_en, price_delta, sort_order")
      .eq("restaurant_id", restaurantId).is("archived_at", null).order("sort_order"),
  ]);
  check(cats.error);
  check(items.error);
  check(opts.error);
  return {
    categories: cats.data ?? [],
    items: (items.data ?? []).map((i) => ({
      ...i,
      price: Number(i.price),
      allergens: i.allergens as string[],
      options: (opts.data ?? []).filter((o) => o.menu_item_id === i.id).map(({ menu_item_id: _m, sort_order: _s, ...o }) => ({ ...o, price_delta: Number(o.price_delta) })),
    })),
  };
}

export async function saveCategory(restaurantId: string, id: string | null, data: CategoryDraft): Promise<string> {
  const { data: savedId, error } = await supabase.rpc("save_category", {
    p_restaurant_id: restaurantId,
    p_id: id as string,
    p_data: data as unknown as Json,
  });
  check(error);
  return savedId ?? id ?? "";
}

export async function reorderCategories(restaurantId: string, ids: string[]) {
  const { error } = await supabase.rpc("reorder_categories", { p_restaurant_id: restaurantId, p_ids: ids });
  check(error);
}

export async function deleteCategory(id: string) {
  const { error } = await supabase.rpc("delete_category", { p_id: id });
  check(error);
}

export async function saveMenuItem(id: string | null, data: ItemDraft, options: MenuOption[]) {
  const { error } = await supabase.rpc("save_menu_item", {
    p_id: id as string, p_data: { ...data, options } as unknown as Json,
  });
  check(error);
}

/** Delete the old image only after the atomic save succeeds. */
export async function saveMenuItemWithMediaCleanup(id: string | null, data: ItemDraft, options: MenuOption[], previousImageUrl: string | null) {
  await saveMenuItem(id, data, options);
  if (previousImageUrl && previousImageUrl !== data.image_url) await removeMedia(previousImageUrl);
}

export async function reorderItems(categoryId: string, ids: string[]) {
  const { error } = await supabase.rpc("reorder_menu_items", { p_category_id: categoryId, p_ids: ids });
  check(error);
}

export async function setItemAvailable(id: string, available: boolean) {
  const { error } = await supabase.rpc("set_item_availability", { p_menu_item_id: id, p_available: available });
  check(error);
}

export async function archiveItem(id: string, archived: boolean) {
  const { error } = await supabase.rpc("archive_menu_item", { p_id: id, p_archived: archived });
  check(error);
}

export async function deleteItem(id: string) {
  const { error } = await supabase.rpc("delete_menu_item", { p_id: id });
  check(error);
}

export async function uploadMenuImage(restaurantId: string, file: File): Promise<string> {
  const ext = IMAGE_TYPES[file.type];
  if (!ext || file.size > MAX_IMAGE_BYTES) throw new Error("UPLOAD_FAILED");
  const path = `${restaurantId}/menu/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, { contentType: file.type });
  if (error) throw new Error("UPLOAD_FAILED");
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Token of the table the "Bekijk als gast" button opens. */
export async function fetchPreviewToken(restaurantId: string): Promise<string | null> {
  const { data, error } = await supabase.from("tables").select("number, qr_token").eq("restaurant_id", restaurantId).eq("active", true).order("number").limit(1);
  check(error);
  return data?.[0]?.qr_token ?? null;
}

export type ImportProgress = { done: number; total: number };
export type ImportResult = {
  importedCategories: number;
  importedItems: number;
  failed: { name: string; error: string }[];
};

/** Saves selected categories and items sequentially through the validated menu RPCs. */
export async function importMenuPlan(
  restaurantId: string,
  categories: ImportCategoryDraft[],
  onProgress?: (p: ImportProgress) => void,
): Promise<ImportResult> {
  const activeCats = categories
    .map((c) => ({
      ...c,
      items: c.items.filter((i) => i.selected && i.errors.length === 0),
    }))
    .filter((c) => c.errors.length === 0 && c.items.length > 0);

  const total = activeCats.reduce((sum, c) => sum + c.items.length, 0);
  let done = 0;
  let importedCategories = 0;
  let importedItems = 0;
  const failed: { name: string; error: string }[] = [];

  for (const cat of activeCats) {
    let categoryId = cat.existingCategoryId;
    if (!categoryId) {
      try {
        categoryId = await saveCategory(restaurantId, null, cat.draft);
        importedCategories++;
      } catch (e) {
        const err = e instanceof Error ? e.message : "UNKNOWN";
        for (const item of cat.items) {
          failed.push({ name: `${cat.draft.name} – ${item.draft.name}`, error: err });
          done++;
        }
        onProgress?.({ done, total });
        continue;
      }
    }

    for (const item of cat.items) {
      try {
        await saveMenuItem(null, { ...item.draft, category_id: categoryId }, item.options);
        importedItems++;
      } catch (e) {
        failed.push({ name: item.draft.name, error: e instanceof Error ? e.message : "UNKNOWN" });
      }
      done++;
      onProgress?.({ done, total });
    }
  }

  return { importedCategories, importedItems, failed };
}
