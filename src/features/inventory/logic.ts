import type { InventoryItem, MovementMode, RecipeDish, RecipeLine } from "./types";

/** Units offered in the form. The database accepts any short text, so older units keep working. */
export const UNITS = ["st", "portie", "fles", "vat", "kg", "g", "l", "cl"] as const;

export const MAX_RECIPE_LINES = 20;
export const MAX_QTY_PER_PORTION = 1000;
export const MAX_NAME = 60;
export const MAX_UNIT = 15;
export const MAX_NOTE = 200;

const numberFormat = new Intl.NumberFormat("nl-BE", { maximumFractionDigits: 3 });

export function formatQty(value: number, unit?: string) {
  const n = numberFormat.format(value);
  return unit ? `${n} ${unit}` : n;
}

/** Parses "1,5", "1.5", "-2" (max. 3 decimals). Returns null for anything else. */
export function parseAmount(input: string, { allowNegative = false } = {}): number | null {
  const s = input.trim().replace(",", ".");
  const re = allowNegative ? /^-?\d{1,9}(\.\d{1,3})?$/ : /^\d{1,9}(\.\d{1,3})?$/;
  if (!re.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

/** Number → text for an input field, Belgian style ("0,25"). */
export function amountToInput(n: number) {
  return String(round3(n)).replace(".", ",");
}

/** Rounds to the database precision (numeric 12,3) to avoid 0.1 + 0.2 artefacts. */
export function round3(n: number) {
  return Math.round(n * 1000) / 1000;
}

/** Low stock = a threshold is set and the stock is at or below it. */
export function isLowStock(
  item: Pick<InventoryItem, "current_stock" | "low_stock_threshold" | "archived_at">,
) {
  return (
    item.archived_at === null &&
    item.low_stock_threshold > 0 &&
    item.current_stock <= item.low_stock_threshold
  );
}

export function isEmpty(item: Pick<InventoryItem, "current_stock">) {
  return item.current_stock <= 0;
}

export function lowStockItems(items: InventoryItem[]) {
  return items
    .filter(isLowStock)
    .sort(
      (a, b) =>
        a.current_stock / (a.low_stock_threshold || 1) -
        b.current_stock / (b.low_stock_threshold || 1),
    );
}

/** Active items first: low stock on top, then alphabetical. */
export function sortItems(items: InventoryItem[]) {
  return [...items].sort((a, b) => {
    const low = Number(isLowStock(b)) - Number(isLowStock(a));
    return low || a.name.localeCompare(b.name, "nl");
  });
}

/**
 * Turns the dialog input into the delta for record_stock_movement.
 * Returns null when the input is invalid, would make the stock negative or changes nothing.
 */
export function movementDelta(
  mode: MovementMode,
  amount: number,
  currentStock: number,
): number | null {
  let delta: number;
  if (mode === "delivery") {
    if (amount <= 0) return null;
    delta = amount;
  } else if (mode === "count") {
    if (amount < 0) return null;
    delta = round3(amount - currentStock);
  } else {
    delta = amount;
  }
  if (delta === 0 || round3(currentStock + delta) < 0) return null;
  return round3(delta);
}

export function validateItemDraft(d: {
  name: string;
  unit: string;
  low_stock_threshold: number;
  initial_stock?: number;
}) {
  const name = d.name.trim();
  if (!name) return "INVALID_NAME";
  if (name.length > MAX_NAME) return "TEXT_TOO_LONG";
  if (!d.unit.trim() || d.unit.trim().length > MAX_UNIT) return "INVALID_UNIT";
  if (!(d.low_stock_threshold >= 0)) return "INVALID_THRESHOLD";
  if (d.initial_stock !== undefined && !(d.initial_stock >= 0)) return "INVALID_STOCK";
  return null;
}

export type RecipeDraftLine = { inventory_item_id: string; quantity_per_portion: number };

/** Mirrors the checks of set_recipe_lines so the user sees the problem before saving. */
export function validateRecipe(lines: RecipeDraftLine[], activeItemIds: Set<string>) {
  if (lines.length > MAX_RECIPE_LINES) return "INVALID_RECIPE";
  const seen = new Set<string>();
  for (const l of lines) {
    if (!activeItemIds.has(l.inventory_item_id) || seen.has(l.inventory_item_id))
      return "INVALID_RECIPE";
    if (!(l.quantity_per_portion > 0) || l.quantity_per_portion > MAX_QTY_PER_PORTION)
      return "INVALID_RECIPE";
    seen.add(l.inventory_item_id);
  }
  return null;
}

/** How many portions of a dish the current stock allows (null = dish is not stock-tracked). */
export function portionsLeft(
  dishId: string,
  lines: RecipeLine[],
  items: Map<string, InventoryItem>,
) {
  const own = lines.filter((l) => l.menu_item_id === dishId);
  if (!own.length) return null;
  return Math.min(
    ...own.map((l) => {
      const stock = items.get(l.inventory_item_id)?.current_stock ?? 0;
      return Math.max(0, Math.floor(round3(stock / l.quantity_per_portion)));
    }),
  );
}

/** Names of the dishes whose recipe uses this item (archiving is refused while this is not empty). */
export function dishesUsing(itemId: string, lines: RecipeLine[], dishes: RecipeDish[]) {
  const ids = new Set(
    lines.filter((l) => l.inventory_item_id === itemId).map((l) => l.menu_item_id),
  );
  return dishes.filter((d) => ids.has(d.id)).map((d) => d.name);
}

/** Dishes grouped per category in menu order. */
export function groupDishes(dishes: RecipeDish[]) {
  const sorted = [...dishes].sort(
    (a, b) => a.category_sort - b.category_sort || a.sort_order - b.sort_order,
  );
  const groups: { category: string; dishes: RecipeDish[] }[] = [];
  for (const d of sorted) {
    const last = groups[groups.length - 1];
    if (last && last.category === d.category) last.dishes.push(d);
    else groups.push({ category: d.category, dishes: [d] });
  }
  return groups;
}
