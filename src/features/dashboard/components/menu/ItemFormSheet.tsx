import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { cheapestCombination, formatPrice, itemMissing, parsePrice } from "../../menu-logic";
import type { ItemDraft, MenuCategory, MenuItem, MenuOption } from "../../menu-types";
import { fromGroups, toGroups, type OptionGroup } from "../../options-model";
import { AllergenChecklist } from "./AllergenChecklist";
import { MenuImageUpload } from "./MenuImageUpload";
import { OptionsEditor } from "./OptionsEditor";
import { TranslationTabs } from "./TranslationTabs";

export type ItemEditTarget = { item: MenuItem } | { categoryId: string } | null;
type Props = {
  target: ItemEditTarget;
  restaurantId: string;
  categories: MenuCategory[];
  pending: boolean;
  onClose: () => void;
  onSave: (id: string | null, data: ItemDraft, options: MenuOption[]) => void;
};

const empty = (categoryId: string): ItemDraft => ({
  category_id: categoryId, name: "", name_fr: "", name_en: "", description: "", description_fr: "", description_en: "",
  price: 0, image_url: null, allergens: [], available: true,
});

export function ItemFormSheet({ target, restaurantId, categories, pending, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<ItemDraft>(empty(""));
  const [price, setPrice] = useState("");
  const [groups, setGroups] = useState<OptionGroup[]>([]);
  const item = target && "item" in target ? target.item : null;

  useEffect(() => {
    if (!target) return;
    if ("item" in target) {
      const { id: _i, sold_out: _s, sort_order: _o, archived_at: _a, options, ...rest } = target.item;
      setDraft(rest);
      setPrice(formatPrice(rest.price));
      setGroups(toGroups(options));
    } else {
      setDraft(empty(target.categoryId));
      setPrice("");
      setGroups([]);
    }
  }, [target]);

  const set = (p: Partial<ItemDraft>) => setDraft((d) => ({ ...d, ...p }));
  const options = fromGroups(groups);
  const missing = itemMissing({ ...draft, options: options ?? [] });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const p = parsePrice(price);
    if (p === null) { toast.error("Prijs moet tussen 0,00 en 999,99 liggen."); return; }
    if (!options) { toast.error("Een meerprijs is ongeldig (bv. 1,50 of -1,00)."); return; }
    if (cheapestCombination(p, options) < 0) { toast.error("Prijs + meerprijzen mag nooit onder 0 gaan."); return; }
    onSave(item?.id ?? null, { ...draft, price: p }, options);
  };

  return (
    <Sheet open={!!target} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
        <SheetHeader><SheetTitle className="text-2xl">{item ? "Gerecht bewerken" : "Nieuw gerecht"}</SheetTitle></SheetHeader>
        <form className="mt-4 space-y-5" onSubmit={submit}>
          <TranslationTabs draft={draft} missing={missing} onChange={set} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="item-price">Prijs (€, incl. btw)</Label>
              <Input id="item-price" inputMode="decimal" required placeholder="12,50" className="h-12 text-base" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="item-cat">Categorie</Label>
              <select id="item-cat" className="h-12 w-full rounded-xl border border-border bg-card px-3 text-base" value={draft.category_id} onChange={(e) => set({ category_id: e.target.value })}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <MenuImageUpload restaurantId={restaurantId} value={draft.image_url} onChange={(url) => set({ image_url: url })} />
          <label className="flex items-center justify-between rounded-xl bg-secondary p-3">
            <span>Beschikbaar (uit = grijs voor gasten)</span>
            <Switch checked={draft.available} onCheckedChange={(v) => set({ available: v })} />
          </label>
          <AllergenChecklist value={draft.allergens} onChange={(a) => set({ allergens: a })} />
          <OptionsEditor groups={groups} onChange={setGroups} />
          <div className="sticky bottom-0 flex gap-2 bg-background py-3">
            <Button type="button" variant="outline" className="h-12 flex-1" onClick={onClose}>Annuleren</Button>
            <Button type="submit" className="h-12 flex-1" disabled={pending}>{pending ? "Opslaan…" : "Opslaan"}</Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
