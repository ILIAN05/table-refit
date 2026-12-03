import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  archiveItem, deleteCategory, deleteItem, fetchMenu, fetchPreviewToken, importMenuPlan,
  reorderCategories, reorderItems, saveCategory, setItemAvailable, uploadMenuImage,
  saveMenuItemWithMediaCleanup, type ImportProgress,
} from "./menu-api";
import type { ImportCategoryDraft } from "./menu-import";
import type { CategoryDraft, ItemDraft, MenuOption } from "./menu-types";
import { dashboardErrorText } from "./texts";

const menuKey = (id: string) => ["dashboard", id, "menu"] as const;
type MenuData = Awaited<ReturnType<typeof fetchMenu>>;

export function useMenu(restaurantId: string) {
  return useQuery({ queryKey: menuKey(restaurantId), queryFn: () => fetchMenu(restaurantId) });
}

export function usePreviewToken(restaurantId: string) {
  return useQuery({ queryKey: ["dashboard", restaurantId, "preview-token"], queryFn: () => fetchPreviewToken(restaurantId) });
}

function useMenuMutation<V>(restaurantId: string, fn: (v: V) => Promise<unknown>, success?: string, optimistic?: (d: MenuData, v: V) => MenuData) {
  const qc = useQueryClient();
  const key = menuKey(restaurantId);
  return useMutation({
      mutationFn: fn,
      onMutate: async (v: V) => {
        if (!optimistic) return undefined;
        await qc.cancelQueries({ queryKey: key });
        const prev = qc.getQueryData<MenuData>(key);
        if (prev) qc.setQueryData(key, optimistic(prev, v));
        return { prev };
      },
      onError: (e, _v, ctx) => {
        if (ctx?.prev) qc.setQueryData(key, ctx.prev);
        toast.error(dashboardErrorText(e));
      },
      onSuccess: () => { if (success) toast.success(success); },
      onSettled: () => qc.invalidateQueries({ queryKey: key }),
    });

}

export function useMenuActions(restaurantId: string) {
  return {
    saveCategory: useMenuMutation(restaurantId, (v: { id: string | null; data: CategoryDraft }) => saveCategory(restaurantId, v.id, v.data), "Categorie opgeslagen"),
    reorderCategories: useMenuMutation(restaurantId, (ids: string[]) => reorderCategories(restaurantId, ids), undefined, (d, ids) => ({
      ...d, categories: ids.flatMap((id, i) => {
        const category = d.categories.find((c) => c.id === id);
        return category ? [{ ...category, sort_order: i + 1 }] : [];
      }),
    })),
    deleteCategory: useMenuMutation(restaurantId, (id: string) => deleteCategory(id), "Categorie verwijderd"),
    saveItem: useMenuMutation(restaurantId, (v: { id: string | null; data: ItemDraft; options: MenuOption[]; previousImageUrl: string | null }) => saveMenuItemWithMediaCleanup(v.id, v.data, v.options, v.previousImageUrl), "Gerecht opgeslagen"),
    reorderItems: useMenuMutation(restaurantId, (v: { categoryId: string; ids: string[] }) => reorderItems(v.categoryId, v.ids), undefined, (d, v) => ({
      ...d, items: d.items.map((i) => (v.ids.includes(i.id) ? { ...i, sort_order: v.ids.indexOf(i.id) + 1 } : i)),
    })),
    setAvailable: useMenuMutation(restaurantId, (v: { id: string; available: boolean }) => setItemAvailable(v.id, v.available), undefined, (d, v) => ({
      ...d, items: d.items.map((i) => (i.id === v.id ? { ...i, available: v.available } : i)),
    })),
    archive: useMenuMutation(restaurantId, (v: { id: string; archived: boolean }) => archiveItem(v.id, v.archived), undefined),
    deleteItem: useMenuMutation(restaurantId, (id: string) => deleteItem(id), "Gerecht verwijderd"),
  };
}
export type MenuActions = ReturnType<typeof useMenuActions>;

export function useUploadMenuImage(restaurantId: string) {
  return useMutation({ mutationFn: (f: File) => uploadMenuImage(restaurantId, f), onError: (e) => toast.error(dashboardErrorText(e)) });
}

export function useImportMenu(restaurantId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: {
      categories: ImportCategoryDraft[];
      onProgress?: ((p: ImportProgress) => void) | undefined;
    }) => importMenuPlan(restaurantId, v.categories, v.onProgress),
    onError: (e) => toast.error(dashboardErrorText(e)),
    onSettled: () => qc.invalidateQueries({ queryKey: menuKey(restaurantId) }),
  });
}
