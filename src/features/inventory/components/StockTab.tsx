import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog, type ConfirmRequest } from "@/features/dashboard/components/ConfirmDialog";
import { useInventoryActions } from "../hooks";
import { dishesUsing, formatQty, lowStockItems, sortItems } from "../logic";
import type { InventoryData, InventoryItem, MovementMode } from "../types";
import { LowStockAlert } from "./LowStockAlert";
import { MovementDialog } from "./MovementDialog";
import { StockItemDialog } from "./StockItemDialog";
import { StockItemRow } from "./StockItemRow";

type Props = { restaurantId: string; data: InventoryData; onShowHistory: (itemId: string) => void };

export function StockTab({ restaurantId, data, onShowHistory }: Props) {
  const actions = useInventoryActions(restaurantId);
  const [editing, setEditing] = useState<InventoryItem | "new" | null>(null);
  const [moving, setMoving] = useState<{ item: InventoryItem; mode: MovementMode } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest>(null);
  const [showArchived, setShowArchived] = useState(false);

  const active = sortItems(data.items.filter((i) => i.archived_at === null));
  const archived = data.items.filter((i) => i.archived_at !== null);
  const low = lowStockItems(data.items);

  const askArchive = (item: InventoryItem) => {
    const used = dishesUsing(item.id, data.lines, data.dishes);
    if (used.length) {
      setConfirm({
        title: `${item.name} zit nog in een recept`,
        description: `Haal het eerst uit de recepten van: ${used.join(", ")}. Zo blijft de voorraad van die gerechten correct.`,
        confirmLabel: "Begrepen",
        onConfirm: () => undefined,
      });
      return;
    }
    setConfirm({
      title: `${item.name} archiveren?`,
      description:
        "Het item verdwijnt uit de lijst. De historiek blijft bewaard en je kan het later terugzetten.",
      confirmLabel: "Archiveren",
      onConfirm: () => actions.archive.mutate({ id: item.id, archived: true }),
    });
  };

  return (
    <div className="space-y-4">
      <LowStockAlert items={low} />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-muted-foreground">
          Gerechten met een recept worden automatisch afgeboekt bij elke bestelling en zijn
          uitverkocht als een ingrediënt op is.
        </p>
        <Button className="h-12" onClick={() => setEditing("new")}>
          Item toevoegen
        </Button>
      </div>
      {active.length === 0 && (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-muted-foreground">
          Nog geen voorraaditems. Voeg er een toe, bv. "Steak 250 g" in stuks.
        </p>
      )}
      <ul className="space-y-2">
        {active.map((item) => (
          <StockItemRow
            key={item.id}
            item={item}
            onMove={(mode) => setMoving({ item, mode })}
            onEdit={() => setEditing(item)}
            onHistory={() => onShowHistory(item.id)}
            onArchive={() => askArchive(item)}
          />
        ))}
      </ul>
      {archived.length > 0 && (
        <div className="space-y-2">
          <Button variant="ghost" className="h-12" onClick={() => setShowArchived((v) => !v)}>
            {showArchived ? "Verberg" : "Toon"} gearchiveerde items ({archived.length})
          </Button>
          {showArchived && (
            <ul className="space-y-2">
              {archived.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 opacity-70"
                >
                  <span className="mr-auto font-semibold">
                    {item.name} · {formatQty(item.current_stock, item.unit)}
                  </span>
                  <Button
                    variant="secondary"
                    className="h-12"
                    disabled={actions.archive.isPending}
                    onClick={() => actions.archive.mutate({ id: item.id, archived: false })}
                  >
                    Terugzetten
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      <StockItemDialog
        open={editing !== null}
        item={editing === "new" ? null : editing}
        busy={actions.save.isPending}
        onClose={() => setEditing(null)}
        onSave={(draft) =>
          actions.save.mutate(
            { id: editing === "new" || !editing ? null : editing.id, draft },
            { onSuccess: () => setEditing(null) },
          )
        }
      />
      <MovementDialog
        request={moving}
        busy={actions.movement.isPending}
        onClose={() => setMoving(null)}
        onSave={(input) => actions.movement.mutate(input, { onSuccess: () => setMoving(null) })}
      />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
