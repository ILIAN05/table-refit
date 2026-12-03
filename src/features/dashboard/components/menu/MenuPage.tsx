import { useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDashboard, useRestaurant } from "../../hooks";
import { useMenu, useMenuActions } from "../../menu-hooks";
import type { MenuCategory, MenuItem } from "../../menu-types";
import { ConfirmDialog, type ConfirmRequest } from "../ConfirmDialog";
import { ArchivedItems } from "./ArchivedItems";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { CategorySection } from "./CategorySection";
import { GuestPreviewButton } from "./GuestPreviewButton";
import { ItemFormSheet, type ItemEditTarget } from "./ItemFormSheet";
import { MenuImportSheet } from "./MenuImportSheet";
import { SortableList } from "./SortableList";

export function MenuPage() {
  const { current } = useDashboard();
  const restaurant = useRestaurant(current.id);
  const menu = useMenu(current.id);
  const actions = useMenuActions(current.id);
  const [editCat, setEditCat] = useState<MenuCategory | "new" | null>(null);
  const [editItem, setEditItem] = useState<ItemEditTarget>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest>(null);
  const isOwner = current.role === "owner";

  if (menu.isLoading) return <p className="p-4 text-muted-foreground">Menu laden…</p>;
  if (menu.error || !menu.data) return <p className="p-4">Het menu kon niet geladen worden.</p>;
  const { categories, items } = menu.data;
  const sorted = [...categories].sort((a, b) => a.sort_order - b.sort_order);
  const archived = items.filter((i) => i.archived_at);

  const askDeleteItem = (i: MenuItem) => setConfirm({
    title: `"${i.name}" verwijderen?`, description: "Dit kan alleen als het gerecht nooit besteld werd. Dit kan niet ongedaan gemaakt worden.",
    confirmLabel: "Verwijderen", onConfirm: () => actions.deleteItem.mutate(i.id),
  });
  const askDeleteCat = (c: MenuCategory) => setConfirm({
    title: `Categorie "${c.name}" verwijderen?`, description: "Alleen lege categorieën kunnen verwijderd worden.",
    confirmLabel: "Verwijderen", onConfirm: () => { actions.deleteCategory.mutate(c.id); setEditCat(null); },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto text-2xl font-bold">Menu</h2>
        <GuestPreviewButton restaurantId={current.id} isDemo={!!restaurant.data?.is_demo} />
        <Button variant="secondary" className="h-12" onClick={() => setImportOpen(true)}>
          <Upload className="mr-2 h-4 w-4" /> Importeren
        </Button>
        <Button className="h-12" onClick={() => setEditCat("new")}>+ Categorie</Button>
      </div>
      {sorted.length === 0 && (
        <p className="text-muted-foreground">
          Nog geen categorieën. Begin met "+ Categorie" of gebruik "Importeren" om snel een volledig menu in te laden.
        </p>
      )}
      <SortableList ids={sorted.map((c) => c.id)} onReorder={(ids) => actions.reorderCategories.mutate(ids)}>
        {(id, handle) => {
          const c = sorted.find((x) => x.id === id);
          if (!c) return null;
          return (
            <CategorySection
              category={c}
              items={items.filter((i) => i.category_id === id)}
              handle={handle}
              actions={actions}
              onEditCategory={() => setEditCat(c)}
              onEditItem={(item) => setEditItem({ item })}
              onNewItem={() => setEditItem({ categoryId: id })}
            />
          );
        }}
      </SortableList>
      <ArchivedItems items={archived} isOwner={isOwner} actions={actions} onDelete={askDeleteItem} />

      <CategoryFormDialog
        category={editCat}
        pending={actions.saveCategory.isPending}
        onClose={() => setEditCat(null)}
        onDelete={isOwner && editCat && editCat !== "new" && !items.some((i) => i.category_id === editCat.id) ? () => askDeleteCat(editCat) : undefined}
        onSave={(cid, data) => actions.saveCategory.mutate({ id: cid, data }, { onSuccess: () => setEditCat(null) })}
      />
      <ItemFormSheet
        target={editItem}
        restaurantId={current.id}
        categories={sorted}
        pending={actions.saveItem.isPending}
        onClose={() => setEditItem(null)}
        onSave={(iid, data, options) => actions.saveItem.mutate({ id: iid, data, options, previousImageUrl: editItem && "item" in editItem ? editItem.item.image_url : null }, { onSuccess: () => setEditItem(null) })}
      />
      <MenuImportSheet
        open={importOpen}
        restaurantId={current.id}
        categories={sorted}
        items={items}
        onClose={() => setImportOpen(false)}
      />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
