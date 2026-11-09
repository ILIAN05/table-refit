import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { isUnbooked } from "../floor-logic";
import type { DetailRound } from "../types";

type Props = {
  open: boolean;
  tableNumber: number;
  rounds: DetailRound[];
  busy: boolean;
  onClose: () => void;
  onConfirm: (confirmUnbooked: boolean) => void;
};

export function CloseTableDialog({ open, tableNumber, rounds, busy, onClose, onConfirm }: Props) {
  const [checked, setChecked] = useState(false);
  useEffect(() => setChecked(false), [open]);
  const unserved = rounds.filter((r) => r.status !== "served" && r.status !== "cancelled");
  const unbooked = rounds.filter(isUnbooked);
  const canClose = unbooked.length === 0 || checked;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Tafel {tableNumber} afsluiten?</DialogTitle>
          <DialogDescription>Het bezoek wordt afgesloten. De volgende scan start een nieuw bezoek. Open verzoeken worden afgehandeld.</DialogDescription>
        </DialogHeader>
        {unserved.length > 0 && (
          <p className="rounded-xl bg-warning p-3 font-semibold text-warning-foreground">
            Let op: {unserved.length === 1 ? "ronde" : "rondes"} {unserved.map((r) => r.round_number).join(", ")} nog niet geserveerd.
          </p>
        )}
        {unbooked.length > 0 && (
          <div className="space-y-3 rounded-xl border-2 border-warning p-3">
            <p className="font-semibold">Nog niet ingeboekt in de kassa:</p>
            <ul className="list-inside list-disc">
              {unbooked.map((r) => (
                <li key={r.order_id}>Ronde {r.round_number} ({(r.items ?? []).map((i) => `${i.quantity}× ${i.name}`).join(", ")})</li>
              ))}
            </ul>
            <label className="flex min-h-12 items-center gap-3 text-base">
              <Checkbox className="h-6 w-6" checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
              Ik bevestig dat alles in de kassa is ingeboekt
            </label>
          </div>
        )}
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>Terug</Button>
          <Button className="h-12 flex-1" disabled={!canClose || busy} onClick={() => onConfirm(unbooked.length > 0)}>
            Tafel afsluiten
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
