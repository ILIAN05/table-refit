import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { DashboardTable } from "../types";

type Props = {
  open: boolean;
  table: DashboardTable | null; // null = new table
  busy: boolean;
  onClose: () => void;
  onSave: (number: number, area: string) => void;
};

export function TableFormDialog({ open, table, busy, onClose, onSave }: Props) {
  const [number, setNumber] = useState("");
  const [area, setArea] = useState("");
  useEffect(() => {
    if (open) { setNumber(table ? String(table.number) : ""); setArea(table?.area ?? ""); }
  }, [open, table]);
  const n = Number(number);
  const valid = Number.isInteger(n) && n >= 1 && n <= 999 && area.length <= 40;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle className="text-2xl">{table ? `Tafel ${table.number} bewerken` : "Tafel toevoegen"}</DialogTitle></DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="table-number" className="text-base">Tafelnummer</Label>
          <Input id="table-number" type="number" inputMode="numeric" className="h-12 text-base" value={number} onChange={(e) => setNumber(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="table-area" className="text-base">Zone (optioneel, bv. Terras)</Label>
          <Input id="table-area" className="h-12 text-base" maxLength={40} value={area} onChange={(e) => setArea(e.target.value)} />
        </div>
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" onClick={onClose}>Annuleren</Button>
          <Button className="h-12 flex-1" disabled={!valid || busy} onClick={() => onSave(n, area.trim())}>Opslaan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
