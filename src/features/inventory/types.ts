export type StockReason = "order" | "cancellation" | "delivery" | "manual_correction" | "pos_sync";

export type InventoryItem = {
  id: string;
  name: string;
  unit: string;
  current_stock: number;
  low_stock_threshold: number;
  archived_at: string | null;
};

export type RecipeLine = {
  menu_item_id: string;
  inventory_item_id: string;
  quantity_per_portion: number;
};

/** A dish (menu item) that can get a recipe. Archived dishes are never listed. */
export type RecipeDish = {
  id: string;
  name: string;
  category: string;
  category_sort: number;
  sort_order: number;
  sold_out: boolean;
};

export type StockMovement = {
  id: string;
  inventory_item_id: string;
  delta: number;
  reason: StockReason;
  note: string | null;
  order_id: string | null;
  created_at: string;
};

export type InventoryData = {
  items: InventoryItem[];
  lines: RecipeLine[];
  dishes: RecipeDish[];
};

export type InventoryItemDraft = {
  name: string;
  unit: string;
  low_stock_threshold: number;
  /** Only used when creating an item. */
  initial_stock?: number;
};

/** delivery = add, correction = signed change, count = new counted level. */
export type MovementMode = "delivery" | "correction" | "count";
