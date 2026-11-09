import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  archiveInventoryItem,
  fetchCurrentStock,
  fetchInventory,
  fetchMovements,
  recordStockMovement,
  saveInventoryItem,
  setRecipeLines,
} from "./api";
import { lowStockItems, round3 } from "./logic";
import { inventoryErrorText } from "./texts";
import type { InventoryItemDraft, RecipeLine } from "./types";

/** Stock changes with every order, so the overview refreshes every 30 seconds. */
const REFRESH_MS = 30_000;

const keys = {
  all: (id: string) => ["inventory", id] as const,
  data: (id: string) => ["inventory", id, "data"] as const,
  movements: (id: string, itemId: string | null) => ["inventory", id, "movements", itemId] as const,
};

export function useInventory(restaurantId: string) {
  return useQuery({
    queryKey: keys.data(restaurantId),
    queryFn: () => fetchInventory(restaurantId),
    refetchInterval: REFRESH_MS,
  });
}

export function useLowStockCount(restaurantId: string) {
  const inv = useInventory(restaurantId);
  return inv.data ? lowStockItems(inv.data.items).length : 0;
}

export function useMovements(restaurantId: string, itemId: string | null) {
  return useQuery({
    queryKey: keys.movements(restaurantId, itemId),
    queryFn: () => fetchMovements(restaurantId, itemId),
    refetchInterval: REFRESH_MS,
  });
}

function useInvMutation<V>(restaurantId: string, fn: (v: V) => Promise<unknown>, success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      if (success) toast.success(success);
      await qc.invalidateQueries({ queryKey: keys.all(restaurantId) });
      // sold-out flags change with stock and recipes
      await qc.invalidateQueries({ queryKey: ["dashboard", restaurantId, "menu"] });
    },
    onError: (e) => toast.error(inventoryErrorText(e)),
  });
}

export type MovementInput = {
  itemId: string;
  delta: number;
  reason: "delivery" | "manual_correction";
  note: string | null;
  /** For a count: the counted level. The delta is then recomputed from the live stock. */
  countedLevel?: number;
};

/**
 * A count is booked against the stock as it is right now, not as it was when the dialog opened:
 * orders placed in between would otherwise make the correction wrong.
 */
async function bookMovement(v: MovementInput) {
  let delta = v.delta;
  if (v.countedLevel !== undefined) {
    delta = round3(v.countedLevel - (await fetchCurrentStock(v.itemId)));
    if (delta === 0) return;
  }
  await recordStockMovement(v.itemId, delta, v.reason, v.note);
}

export function useInventoryActions(restaurantId: string) {
  return {
    save: useInvMutation(
      restaurantId,
      (v: { id: string | null; draft: InventoryItemDraft }) =>
        saveInventoryItem(restaurantId, v.id, v.draft),
      "Voorraaditem opgeslagen",
    ),
    archive: useInvMutation(restaurantId, (v: { id: string; archived: boolean }) =>
      archiveInventoryItem(v.id, v.archived),
    ),
    movement: useInvMutation(
      restaurantId,
      (v: MovementInput) => bookMovement(v),
      "Voorraad bijgewerkt",
    ),
    recipe: useInvMutation(
      restaurantId,
      (v: { menuItemId: string; lines: Omit<RecipeLine, "menu_item_id">[] }) =>
        setRecipeLines(v.menuItemId, v.lines),
      "Recept opgeslagen",
    ),
  };
}
export type InventoryActions = ReturnType<typeof useInventoryActions>;
