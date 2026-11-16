import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import type { MenuItem, MenuOption } from "../types";
import { linePrice } from "../cart";
import { allergenName } from "../i18n-data";
import { formatPrice, tr, trName, useLang } from "../useGuestLang";
import { QuantityStepper } from "./QuantityStepper";

type Props = {
  item: MenuItem | null;
  maxQty: number;
  onClose: () => void;
  onAdd: (item: MenuItem, quantity: number, note: string, optionIds: string[]) => void;
};

function groupOptions(options: MenuOption[]) {
  const groups = new Map<string, MenuOption[]>();
  for (const o of options) groups.set(o.group_name, [...(groups.get(o.group_name) ?? []), o]);
  return [...groups.values()];
}

export function ItemSheet({ item, maxQty, onClose, onAdd }: Props) {
  const { lang, t } = useLang();
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    setQty(1);
    setNote("");
    setSelected([]);
  }, [item?.id]);

  if (!item) return null;
  const groups = groupOptions(item.options);

  // groups with several options = pick one; a single option = on/off
  const pick = (group: MenuOption[], id: string) => {
    const ids = group.map((o) => o.id);
    setSelected((prev) => {
      if (group.length === 1) return prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      const rest = prev.filter((x) => !ids.includes(x));
      return prev.includes(id) ? rest : [...rest, id];
    });
  };

  return (
    <Sheet open={!!item} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl">{trName(item, lang)}</SheetTitle>
          <SheetDescription>{tr(item, "description", lang)}</SheetDescription>
          {item.allergens.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-foreground">{t.allergens}:</span>
              {item.allergens.map((a) => (
                <span key={a} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">{allergenName(a, lang)}</span>
              ))}
            </div>
          )}
          <p className="text-xs italic text-muted-foreground">{t.allergyNote}</p>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-6">
          {groups.map((group) => (
            <fieldset key={group[0]?.group_name}>
              <legend className="mb-2 font-semibold text-foreground">{group[0] ? tr(group[0], "group_name", lang) : ""}</legend>
              <div className="flex flex-wrap gap-2">
                {group.map((o) => {
                  const active = selected.includes(o.id);
                  return (
                    <button key={o.id} type="button" onClick={() => pick(group, o.id)} aria-pressed={active}
                      className={`h-12 rounded-xl px-4 text-sm font-medium ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                      {trName(o, lang)}
                      {Number(o.price_delta) !== 0 && ` ${Number(o.price_delta) > 0 ? "+" : "−"}${formatPrice(Math.abs(Number(o.price_delta)), lang)}`}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}

          <div>
            <label htmlFor="item-note" className="mb-2 block font-semibold text-foreground">{t.note}</label>
            <Textarea id="item-note" value={note} maxLength={200} onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder} className="min-h-20 rounded-xl text-base" />
          </div>

          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">{t.quantity}</span>
            <QuantityStepper value={qty} max={maxQty} onChange={setQty} label={t.quantity} />
          </div>

          <Button className="h-14 w-full rounded-2xl text-lg" onClick={() => onAdd(item, qty, note, selected)}>
            {t.addToCart} · {formatPrice(linePrice(item, selected) * qty, lang)}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
