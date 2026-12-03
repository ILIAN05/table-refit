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
import type { MovementInput } from "../hooks";
import { MAX_NOTE, formatQty, movementDelta, parseAmount, round3 } from "../logic";
import type { InventoryItem, MovementMode } from "../types";

type Props = {
  request: { item: InventoryItem; mode: MovementMode } | null;
  busy: boolean;
  onClose: () => void;
  onSave: (input: MovementInput) => void;
};

const COPY: Record<MovementMode, { title: string; amount: string; help: string }> = {
  delivery: {
    title: "Levering",
    amount: "Geleverde hoeveelheid",
    help: "Wordt bij de huidige voorraad opgeteld.",
  },
  count: {
    title: "Telling",
    amount: "Getelde voorraad",
    help: "Vul in wat er echt ligt. Het verschil wordt als correctie geboekt.",
  },
  correction: {
    title: "Correctie",
    amount: "Wijziging (bv. -2 voor breuk)",
    help: "Gebruik + of −. Vul altijd een reden in.",
  },
};

export function MovementDialog({ request, busy, onClose, onSave }: Props) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => {
    if (request) {
      setAmount("");
      setNote("");
    }
  }, [request]);
  if (!request) return null;

  const { item, mode } = request;
  const copy = COPY[mode];
  const value = parseAmount(amount, { allowNegative: mode === "correction" });
  const delta = value === null ? null : movementDelta(mode, value, item.current_stock);
  const needsNote = mode === "correction";
  const valid = delta !== null && (!needsNote || note.trim().length > 0) && note.length <= MAX_NOTE;

  const save = () => {
    if (delta === null) return;
    const countNote = mode === "count" ? `Telling: ${formatQty(value ?? 0, item.unit)}` : "";
    const fullNote = [countNote, note.trim()].filter(Boolean).join(" – ").slice(0, MAX_NOTE);
    onSave({
      itemId: item.id,
      delta,
      reason: mode === "delivery" ? "delivery" : "manual_correction",
      note: fullNote || null,
      ...(mode === "count" ? { countedLevel: value ?? 0 } : {}),
    });
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {copy.title}: {item.name}
          </DialogTitle>
        </DialogHeader>
        <p className="text-base">
          Huidige voorraad: <strong>{formatQty(item.current_stock, item.unit)}</strong>
        </p>
        <div className="space-y-2">
          <Label htmlFor="mv-amount" className="text-base">
            {copy.amount} ({item.unit})
          </Label>
          <Input
            id="mv-amount"
            inputMode={mode === "correction" ? "text" : "decimal"}
            autoFocus
            className="h-12 text-base"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <p className="text-sm text-muted-foreground">{copy.help}</p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="mv-note" className="text-base">
            {needsNote ? "Reden" : "Opmerking (optioneel)"}
          </Label>
          <Input
            id="mv-note"
            className="h-12 text-base"
            maxLength={MAX_NOTE}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              mode === "delivery" ? "bv. leverancier, bonnummer" : "bv. breuk, vervallen"
            }
          />
        </div>
        {amount && delta === null && (
          <p className="text-sm text-destructive">
            Ongeldige hoeveelheid, geen wijziging of de voorraad zou onder 0 gaan.
          </p>
        )}
        {delta !== null && (
          <p className="text-base">
            Nieuwe voorraad:{" "}
            <strong>{formatQty(round3(item.current_stock + delta), item.unit)}</strong>
            {mode === "count" && ` (${delta > 0 ? "+" : ""}${formatQty(delta)})`}
          </p>
        )}
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>
            Annuleren
          </Button>
          <Button className="h-12 flex-1" disabled={!valid || busy} onClick={save}>
            Boeken
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
