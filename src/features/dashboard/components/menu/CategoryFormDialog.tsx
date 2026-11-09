import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { CategoryDraft, MenuCategory } from "../../menu-types";

type Props = {
  category: MenuCategory | "new" | null;
  pending: boolean;
  onClose: () => void;
  onDelete?: (() => void) | undefined;
  onSave: (id: string | null, data: CategoryDraft) => void;
};

const EMPTY: CategoryDraft = { name: "", name_fr: "", name_en: "", station: "kitchen", active: true };

export function CategoryFormDialog({ category, pending, onClose, onDelete, onSave }: Props) {
  const [d, setD] = useState<CategoryDraft>(EMPTY);
  useEffect(() => {
    if (category && category !== "new") setD({ name: category.name, name_fr: category.name_fr ?? "", name_en: category.name_en ?? "", station: category.station, active: category.active });
    else setD(EMPTY);
  }, [category]);
  const set = (p: Partial<CategoryDraft>) => setD((o) => ({ ...o, ...p }));
  const id = category && category !== "new" ? category.id : null;

  return (
    <Dialog open={!!category} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle className="text-2xl">{id ? "Categorie bewerken" : "Nieuwe categorie"}</DialogTitle></DialogHeader>
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSave(id, d); }}>
          {(["name", "name_fr", "name_en"] as const).map((k) => (
            <div key={k} className="space-y-1">
              <Label htmlFor={`cat-${k}`}>Naam {k === "name" ? "NL" : k.slice(5).toUpperCase()}{k !== "name" && " (optioneel)"}</Label>
              <Input id={`cat-${k}`} className="h-12 text-base" maxLength={60} required={k === "name"} value={d[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} />
            </div>
          ))}
          <div className="flex gap-2">
            {(["kitchen", "bar"] as const).map((s) => (
              <Button key={s} type="button" variant={d.station === s ? "default" : "secondary"} className="h-12 flex-1" onClick={() => set({ station: s })}>
                {s === "kitchen" ? "Keuken" : "Bar"}
              </Button>
            ))}
          </div>
          <label className="flex items-center justify-between rounded-xl bg-secondary p-3">
            <span>Actief (zichtbaar voor gasten)</span>
            <Switch checked={d.active} onCheckedChange={(v) => set({ active: v })} />
          </label>
          {onDelete && <Button type="button" variant="destructive" className="h-12 w-full" onClick={onDelete}>Lege categorie verwijderen</Button>}
          <DialogFooter className="flex-row gap-2">
            <Button type="button" variant="outline" className="h-12 flex-1" onClick={onClose}>Annuleren</Button>
            <Button type="submit" className="h-12 flex-1" disabled={pending}>{pending ? "Opslaan…" : "Opslaan"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
