import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MAX_NAME, UNITS, amountToInput, parseAmount, validateItemDraft } from "../logic";
import { inventoryErrorText } from "../texts";
import type { InventoryItem, InventoryItemDraft } from "../types";

type Props = {
  open: boolean;
  item: InventoryItem | null; // null = new item
  busy: boolean;
  onClose: () => void;
  onSave: (draft: InventoryItemDraft) => void;
};

const field = "h-12 w-full rounded-xl border border-border bg-card px-3 text-base";

export function StockItemDialog({ open, item, busy, onClose, onSave }: Props) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<string>("st");
  const [threshold, setThreshold] = useState("");
  const [initial, setInitial] = useState("");

  useEffect(() => {
    if (!open) return;
    setName(item?.name ?? "");
    setUnit(item?.unit ?? "st");
    setThreshold(item ? amountToInput(item.low_stock_threshold) : "0");
    setInitial("0");
  }, [open, item]);

  const thresholdValue = parseAmount(threshold);
  const initialValue = item ? undefined : parseAmount(initial);
  const draft: InventoryItemDraft = {
    name: name.trim(),
    unit,
    low_stock_threshold: thresholdValue ?? -1,
    ...(item ? {} : { initial_stock: initialValue ?? -1 }),
  };
  const error = validateItemDraft(draft);
  // the unit list contains the existing unit too, so older units keep working
  const units =
    item && !UNITS.includes(item.unit as (typeof UNITS)[number]) ? [item.unit, ...UNITS] : UNITS;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {item ? `${item.name} bewerken` : "Voorraaditem toevoegen"}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="inv-name" className="text-base">
            Naam
          </Label>
          <Input
            id="inv-name"
            className="h-12 text-base"
            maxLength={MAX_NAME}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="bv. Steak witblauw 250 g"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="inv-unit" className="text-base">
              Eenheid
            </Label>
            <select
              id="inv-unit"
              className={field}
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {units.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="inv-threshold" className="text-base">
              Waarschuwing vanaf
            </Label>
            <Input
              id="inv-threshold"
              inputMode="decimal"
              className="h-12 text-base"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </div>
        </div>
        {!item && (
          <div className="space-y-2">
            <Label htmlFor="inv-initial" className="text-base">
              Beginvoorraad
            </Label>
            <Input
              id="inv-initial"
              inputMode="decimal"
              className="h-12 text-base"
              value={initial}
              onChange={(e) => setInitial(e.target.value)}
            />
          </div>
        )}
        <p className="text-sm text-muted-foreground">
          {item
            ? "De voorraad zelf pas je aan met Levering, Telling of Correctie, zodat alles in de historiek komt."
            : "Zet de waarschuwing op 0 als je geen melding bij lage voorraad wil."}
        </p>
        {error && (name || item) && (
          <p className="text-sm text-destructive">{inventoryErrorText(new Error(error))}</p>
        )}
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>
            Annuleren
          </Button>
          <Button className="h-12 flex-1" disabled={!!error || busy} onClick={() => onSave(draft)}>
            Opslaan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
