import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const QUICK_REASONS = ["Uitverkocht", "Op vraag van de gast", "Dubbele bestelling", "Fout ingegeven"];

type Props = { tableNumber: number | null; busy: boolean; warning?: string | undefined; onClose: () => void; onConfirm: (reason: string) => void };

export function CancelDialog({ tableNumber, busy, warning, onClose, onConfirm }: Props) {
  const [reason, setReason] = useState("");
  useEffect(() => setReason(""), [tableNumber]);
  const valid = reason.trim().length > 0;

  return (
    <Dialog open={tableNumber !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Bestelling tafel {tableNumber} annuleren</DialogTitle>
          <DialogDescription>Een reden is verplicht. De voorraad wordt automatisch teruggezet.</DialogDescription>
        </DialogHeader>
        {warning && (
          <p role="alert" className="rounded-xl bg-warning/15 p-3 text-sm font-semibold text-warning">
            {warning}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((r) => (
            <button key={r} type="button" onClick={() => setReason(r)}
              className={`h-12 rounded-xl px-4 font-medium ${reason === r ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
              {r}
            </button>
          ))}
        </div>
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reden" className="min-h-20 text-base" maxLength={200} />
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>Terug</Button>
          <Button variant="destructive" className="h-12 flex-1" disabled={!valid || busy} onClick={() => onConfirm(reason.trim())}>
            Annuleren bevestigen
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
