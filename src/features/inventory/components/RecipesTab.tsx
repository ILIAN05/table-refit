import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useInventoryActions } from "../hooks";
import { formatQty, groupDishes, portionsLeft } from "../logic";
import type { InventoryData, RecipeDish } from "../types";
import { RecipeEditorSheet } from "./RecipeEditorSheet";

type Props = { restaurantId: string; data: InventoryData };

export function RecipesTab({ restaurantId, data }: Props) {
  const actions = useInventoryActions(restaurantId);
  const [editing, setEditing] = useState<RecipeDish | null>(null);
  const itemsById = useMemo(() => new Map(data.items.map((i) => [i.id, i])), [data.items]);
  const groups = groupDishes(data.dishes);

  return (
    <div className="space-y-4">
      <p className="text-muted-foreground">
        Koppel per gerecht welke voorraad één portie verbruikt. Gerechten zonder recept worden niet
        bijgehouden en raken nooit automatisch uitverkocht.
      </p>
      {groups.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">
          Er staan nog geen gerechten op het menu.
        </p>
      )}
      {groups.map((g) => (
        <section key={g.category} className="space-y-2">
          <h3 className="text-lg font-semibold">{g.category || "Zonder categorie"}</h3>
          <ul className="space-y-2">
            {g.dishes.map((dish) => {
              const lines = data.lines.filter((l) => l.menu_item_id === dish.id);
              const left = portionsLeft(dish.id, data.lines, itemsById);
              return (
                <li
                  key={dish.id}
                  className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3"
                >
                  <div className="mr-auto min-w-40">
                    <p className="text-lg font-bold">
                      {dish.name}
                      {dish.sold_out && (
                        <span className="ml-2 rounded-lg bg-warning px-2 py-0.5 text-sm text-warning-foreground">
                          Uitverkocht
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {lines.length === 0
                        ? "Geen recept – voorraad niet bijgehouden"
                        : lines
                            .map((l) => {
                              const inv = itemsById.get(l.inventory_item_id);
                              return `${inv?.name ?? "?"} ${formatQty(l.quantity_per_portion, inv?.unit)}`;
                            })
                            .join(" · ")}
                    </p>
                    {left !== null && (
                      <p className="text-sm">
                        Nog {left} {left === 1 ? "portie" : "porties"} mogelijk
                      </p>
                    )}
                  </div>
                  <Button variant="secondary" className="h-12" onClick={() => setEditing(dish)}>
                    {lines.length ? "Recept bewerken" : "Recept toevoegen"}
                  </Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <RecipeEditorSheet
        dish={editing}
        items={data.items}
        lines={editing ? data.lines.filter((l) => l.menu_item_id === editing.id) : []}
        busy={actions.recipe.isPending}
        onClose={() => setEditing(null)}
        onSave={(lines) =>
          editing &&
          actions.recipe.mutate(
            { menuItemId: editing.id, lines },
            { onSuccess: () => setEditing(null) },
          )
        }
      />
    </div>
  );
}
