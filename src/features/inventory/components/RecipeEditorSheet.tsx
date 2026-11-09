import { useEffect, useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  MAX_RECIPE_LINES,
  amountToInput,
  parseAmount,
  validateRecipe,
  type RecipeDraftLine,
} from "../logic";
import { inventoryErrorText } from "../texts";
import type { InventoryItem, RecipeDish, RecipeLine } from "../types";

type Props = {
  dish: RecipeDish | null;
  items: InventoryItem[];
  lines: RecipeLine[];
  busy: boolean;
  onClose: () => void;
  onSave: (lines: RecipeDraftLine[]) => void;
};

type Row = { key: string; itemId: string; qty: string };
const field = "h-12 w-full rounded-xl border border-border bg-card px-3 text-base";

export function RecipeEditorSheet({ dish, items, lines, busy, onClose, onSave }: Props) {
  const [rows, setRows] = useState<Row[]>([]);
  const active = useMemo(
    () =>
      items
        .filter((i) => i.archived_at === null)
        .sort((a, b) => a.name.localeCompare(b.name, "nl")),
    [items],
  );
  const activeIds = useMemo(() => new Set(active.map((i) => i.id)), [active]);

  useEffect(() => {
    if (dish) {
      setRows(
        lines.map((l) => ({
          key: l.inventory_item_id,
          itemId: l.inventory_item_id,
          qty: amountToInput(l.quantity_per_portion),
        })),
      );
    }
    // reset only when another dish is opened
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dish?.id]);

  const draft: RecipeDraftLine[] = rows.map((r) => ({
    inventory_item_id: r.itemId,
    quantity_per_portion: parseAmount(r.qty) ?? 0,
  }));
  const error = rows.some((r) => !r.itemId) ? "INVALID_RECIPE" : validateRecipe(draft, activeIds);
  const update = (key: string, patch: Partial<Row>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <Sheet open={!!dish} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-4 overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="text-2xl">Recept: {dish?.name}</SheetTitle>
        </SheetHeader>
        <p className="text-muted-foreground">
          Wat verbruikt één portie? Bij elke bestelling wordt dit van de voorraad afgetrokken.
        </p>
        {active.length === 0 && (
          <p className="text-warning">Maak eerst voorraaditems aan in het tabblad Voorraad.</p>
        )}
        <ul className="space-y-2">
          {rows.map((r) => {
            const unit = active.find((i) => i.id === r.itemId)?.unit;
            return (
              <li key={r.key} className="flex items-center gap-2">
                <select
                  aria-label="Ingrediënt"
                  className={field}
                  value={r.itemId}
                  onChange={(e) => update(r.key, { itemId: e.target.value })}
                >
                  <option value="">Kies…</option>
                  {active.map((i) => (
                    <option
                      key={i.id}
                      value={i.id}
                      disabled={i.id !== r.itemId && rows.some((x) => x.itemId === i.id)}
                    >
                      {i.name}
                    </option>
                  ))}
                </select>
                <Input
                  aria-label="Hoeveelheid per portie"
                  inputMode="decimal"
                  className="h-12 w-24 text-base"
                  value={r.qty}
                  onChange={(e) => update(r.key, { qty: e.target.value })}
                />
                <span className="w-12 text-sm text-muted-foreground">{unit ?? ""}</span>
                <Button
                  variant="ghost"
                  className="h-12 w-12"
                  aria-label="Regel verwijderen"
                  onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                >
                  <Trash2 className="h-5 w-5" />
                </Button>
              </li>
            );
          })}
        </ul>
        <Button
          variant="secondary"
          className="h-12"
          disabled={rows.length >= MAX_RECIPE_LINES || active.length === 0}
          onClick={() =>
            setRows((rs) => [...rs, { key: crypto.randomUUID(), itemId: "", qty: "1" }])
          }
        >
          Ingrediënt toevoegen
        </Button>
        {rows.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Zonder ingrediënten wordt dit gerecht niet meer bijgehouden.
          </p>
        )}
        {error && rows.length > 0 && (
          <p className="text-sm text-destructive">{inventoryErrorText(new Error(error))}</p>
        )}
        <SheetFooter className="mt-auto flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>
            Annuleren
          </Button>
          <Button className="h-12 flex-1" disabled={!!error || busy} onClick={() => onSave(draft)}>
            Opslaan
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
