import { describe, expect, it } from "vitest";
import {
  amountToInput,
  dishesUsing,
  formatQty,
  groupDishes,
  isLowStock,
  lowStockItems,
  movementDelta,
  parseAmount,
  portionsLeft,
  sortItems,
  validateItemDraft,
  validateRecipe,
} from "@/features/inventory/logic";
import type { InventoryItem, RecipeDish, RecipeLine } from "@/features/inventory/types";

const item = (over: Partial<InventoryItem>): InventoryItem => ({
  id: "i1",
  name: "Steak",
  unit: "st",
  current_stock: 10,
  low_stock_threshold: 5,
  archived_at: null,
  ...over,
});

describe("amounts", () => {
  it("accepts Belgian and English decimals, max 3 decimals", () => {
    expect(parseAmount("0,25")).toBe(0.25);
    expect(parseAmount(" 1.5 ")).toBe(1.5);
    expect(parseAmount("2,1234")).toBeNull();
    expect(parseAmount("abc")).toBeNull();
    expect(parseAmount("")).toBeNull();
  });
  it("only accepts negatives when allowed", () => {
    expect(parseAmount("-2")).toBeNull();
    expect(parseAmount("-2", { allowNegative: true })).toBe(-2);
  });
  it("formats in nl-BE", () => {
    expect(formatQty(0.25, "kg")).toBe("0,25 kg");
    expect(amountToInput(0.1 + 0.2)).toBe("0,3");
  });
});

describe("low stock", () => {
  it("warns at or below the threshold", () => {
    expect(isLowStock(item({ current_stock: 5 }))).toBe(true);
    expect(isLowStock(item({ current_stock: 6 }))).toBe(false);
  });
  it("never warns without threshold or for archived items", () => {
    expect(isLowStock(item({ current_stock: 0, low_stock_threshold: 0 }))).toBe(false);
    expect(isLowStock(item({ current_stock: 0, archived_at: "2026-11-09" }))).toBe(false);
  });
  it("lists the most critical item first and sorts low items on top", () => {
    const a = item({ id: "a", name: "A", current_stock: 4, low_stock_threshold: 5 });
    const b = item({ id: "b", name: "B", current_stock: 1, low_stock_threshold: 5 });
    const c = item({ id: "c", name: "C", current_stock: 50 });
    expect(lowStockItems([a, b, c]).map((i) => i.id)).toEqual(["b", "a"]);
    expect(sortItems([c, a, b]).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });
});

describe("stock movements", () => {
  it("delivery adds a positive amount", () => {
    expect(movementDelta("delivery", 12, 3)).toBe(12);
    expect(movementDelta("delivery", 0, 3)).toBeNull();
  });
  it("count books the difference", () => {
    expect(movementDelta("count", 7, 10)).toBe(-3);
    expect(movementDelta("count", 10.5, 10)).toBe(0.5);
    expect(movementDelta("count", 10, 10)).toBeNull(); // nothing changes
  });
  it("correction never goes below zero", () => {
    expect(movementDelta("correction", -2, 3)).toBe(-2);
    expect(movementDelta("correction", -4, 3)).toBeNull();
  });
  it("avoids floating point artefacts", () => {
    expect(movementDelta("count", 0.3, 0.1)).toBe(0.2);
  });
});

describe("item form", () => {
  it("validates name, unit, threshold and initial stock", () => {
    expect(
      validateItemDraft({ name: "Frieten", unit: "kg", low_stock_threshold: 2, initial_stock: 10 }),
    ).toBeNull();
    expect(validateItemDraft({ name: "  ", unit: "kg", low_stock_threshold: 2 })).toBe(
      "INVALID_NAME",
    );
    expect(validateItemDraft({ name: "x".repeat(61), unit: "kg", low_stock_threshold: 2 })).toBe(
      "TEXT_TOO_LONG",
    );
    expect(validateItemDraft({ name: "A", unit: "", low_stock_threshold: 2 })).toBe("INVALID_UNIT");
    expect(validateItemDraft({ name: "A", unit: "kg", low_stock_threshold: -1 })).toBe(
      "INVALID_THRESHOLD",
    );
    expect(
      validateItemDraft({ name: "A", unit: "kg", low_stock_threshold: 0, initial_stock: -1 }),
    ).toBe("INVALID_STOCK");
  });
});

describe("recipes", () => {
  const active = new Set(["steak", "fries"]);
  it("accepts a valid recipe and an empty one", () => {
    expect(
      validateRecipe([{ inventory_item_id: "steak", quantity_per_portion: 1 }], active),
    ).toBeNull();
    expect(validateRecipe([], active)).toBeNull();
  });
  it("rejects duplicates, unknown items and bad quantities", () => {
    const steak = { inventory_item_id: "steak", quantity_per_portion: 1 };
    expect(validateRecipe([steak, steak], active)).toBe("INVALID_RECIPE");
    expect(validateRecipe([{ inventory_item_id: "gone", quantity_per_portion: 1 }], active)).toBe(
      "INVALID_RECIPE",
    );
    expect(validateRecipe([{ ...steak, quantity_per_portion: 0 }], active)).toBe("INVALID_RECIPE");
    expect(validateRecipe([{ ...steak, quantity_per_portion: 1001 }], active)).toBe(
      "INVALID_RECIPE",
    );
  });

  const lines: RecipeLine[] = [
    { menu_item_id: "dish", inventory_item_id: "steak", quantity_per_portion: 1 },
    { menu_item_id: "dish", inventory_item_id: "fries", quantity_per_portion: 0.25 },
  ];
  const items = new Map([
    ["steak", item({ id: "steak", current_stock: 20 })],
    ["fries", item({ id: "fries", current_stock: 1.1, unit: "kg" })],
  ]);
  it("computes portions left from the scarcest ingredient", () => {
    expect(portionsLeft("dish", lines, items)).toBe(4);
    expect(portionsLeft("other", lines, items)).toBeNull();
  });
  it("finds the dishes that use an item", () => {
    const dishes: RecipeDish[] = [
      {
        id: "dish",
        name: "Steak-friet",
        category: "Hoofd",
        category_sort: 1,
        sort_order: 1,
        sold_out: false,
      },
    ];
    expect(dishesUsing("fries", lines, dishes)).toEqual(["Steak-friet"]);
    expect(dishesUsing("beer", lines, dishes)).toEqual([]);
  });
  it("groups dishes per category in menu order", () => {
    const d = (
      id: string,
      category: string,
      category_sort: number,
      sort_order: number,
    ): RecipeDish => ({ id, name: id, category, category_sort, sort_order, sold_out: false });
    const groups = groupDishes([
      d("ijs", "Dessert", 3, 1),
      d("steak", "Hoofd", 2, 2),
      d("stoof", "Hoofd", 2, 1),
    ]);
    expect(groups.map((g) => [g.category, g.dishes.map((x) => x.id)])).toEqual([
      ["Hoofd", ["stoof", "steak"]],
      ["Dessert", ["ijs"]],
    ]);
  });
});
