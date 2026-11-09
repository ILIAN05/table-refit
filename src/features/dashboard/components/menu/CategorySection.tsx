import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { categoryMissing } from "../../menu-logic";
import type { MenuActions } from "../../menu-hooks";
import type { MenuCategory, MenuItem } from "../../menu-types";
import { ItemRow } from "./ItemRow";
import { MissingBadge } from "./MissingBadge";
import { SortableList } from "./SortableList";

type Props = {
  category: MenuCategory;
  items: MenuItem[];
  handle: ReactNode;
  actions: MenuActions;
  onEditCategory: () => void;
  onEditItem: (item: MenuItem) => void;
  onNewItem: () => void;
};

export function CategorySection({ category, items, handle, actions, onEditCategory, onEditItem, onNewItem }: Props) {
  const visible = items.filter((i) => !i.archived_at).sort((a, b) => a.sort_order - b.sort_order);
  return (
    <section className="space-y-2 rounded-3xl border border-border p-3">
      <header className="flex flex-wrap items-center gap-2">
        {handle}
        <h3 className="text-xl font-bold">{category.name}</h3>
        <span className="rounded-lg bg-secondary px-2 py-0.5 text-sm">{category.station === "bar" ? "Bar" : "Keuken"}</span>
        {!category.active && <span className="rounded-lg bg-muted px-2 py-0.5 text-sm text-muted-foreground">Inactief</span>}
        <MissingBadge langs={categoryMissing(category)} />
        <div className="ml-auto flex gap-2">
          <Button variant="secondary" className="h-12" onClick={onEditCategory}>Bewerken</Button>
          <Button className="h-12" onClick={onNewItem}>+ Gerecht</Button>
        </div>
      </header>
      {visible.length === 0 ? (
        <p className="p-3 text-muted-foreground">Nog geen gerechten.</p>
      ) : (
        <SortableList ids={visible.map((i) => i.id)} onReorder={(ids) => actions.reorderItems.mutate({ categoryId: category.id, ids })}>
          {(id, h) => {
            const item = visible.find((i) => i.id === id)!;
            return (
              <ItemRow
                item={item}
                handle={h}
                onEdit={() => onEditItem(item)}
                onAvailable={(v) => actions.setAvailable.mutate({ id, available: v })}
                onArchive={() => actions.archive.mutate({ id, archived: true })}
              />
            );
          }}
        </SortableList>
      )}
    </section>
  );
}
