import { useEffect, useRef, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MenuItem } from "@/features/guest/types";
import { useStaffMenu } from "../floor-hooks";
import type { StaffOrderLine } from "../types";

type Props = {
  open: boolean;
  tableNumber: number;
  token: string;
  busy: boolean;
  onClose: () => void;
  onSubmit: (lines: StaffOrderLine[], clientRequestId: string) => Promise<unknown>;
};

const euro = (n: number) => `€ ${n.toFixed(2).replace(".", ",")}`;

function groupsOf(item: MenuItem) {
  const map = new Map<string, MenuItem["options"]>();
  item.options.forEach((o) => map.set(o.group_name, [...(map.get(o.group_name) ?? []), o]));
  return [...map.entries()];
}

export function StaffOrderSheet({ open, tableNumber, token, busy, onClose, onSubmit }: Props) {
  const menu = useStaffMenu(open ? token : undefined);
  const [lines, setLines] = useState<StaffOrderLine[]>([]);
  const requestId = useRef(crypto.randomUUID());
  useEffect(() => {
    if (open) { setLines([]); requestId.current = crypto.randomUUID(); }
  }, [open]);
  useEffect(() => {
    requestId.current = crypto.randomUUID();
  }, [lines]);

  const items = new Map((menu.data?.categories ?? []).flatMap((c) => c.items).map((i) => [i.id, i]));
  const add = (item: MenuItem) =>
    setLines((ls) => [...ls, { key: crypto.randomUUID(), menuItemId: item.id, name: item.name, quantity: 1, note: "", optionIds: [] }]);
  const update = (key: string, patch: Partial<StaffOrderLine>) => setLines((ls) => ls.map((l) => (l.key === key ? { ...l, ...patch } : l)));
  const remove = (key: string) => setLines((ls) => ls.filter((l) => l.key !== key));

  const pickOption = (line: StaffOrderLine, groupIds: string[], id: string) =>
    update(line.key, { optionIds: [...line.optionIds.filter((o) => !groupIds.includes(o)), ...(id ? [id] : [])] });

  const submit = async () => {
    try {
      await onSubmit(lines, requestId.current);
      onClose();
    } catch {
      // error toast is shown by the mutation; keep the lines so the waiter can fix them
    }
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="bottom" className="flex max-h-[92vh] flex-col gap-4 overflow-y-auto rounded-t-3xl">
        <SheetHeader><SheetTitle className="text-2xl">Bestellen voor tafel {tableNumber}</SheetTitle></SheetHeader>
        {lines.length > 0 && (
          <ul className="space-y-3">
            {lines.map((line) => {
              const item = items.get(line.menuItemId);
              return (
                <li key={line.key} className="space-y-2 rounded-2xl bg-secondary p-3">
                  <div className="flex items-center gap-2">
                    <span className="flex-1 text-lg font-semibold">{line.name}</span>
                    <Button variant="outline" className="h-12 w-12" onClick={() => line.quantity > 1 ? update(line.key, { quantity: line.quantity - 1 }) : remove(line.key)}>−</Button>
                    <span className="w-8 text-center text-xl font-bold">{line.quantity}</span>
                    <Button variant="outline" className="h-12 w-12" onClick={() => update(line.key, { quantity: line.quantity + 1 })}>+</Button>
                  </div>
                  {item && groupsOf(item).map(([group, opts]) => (
                    <select key={group} className="h-12 w-full rounded-xl border border-border bg-background px-3"
                      value={opts.find((o) => line.optionIds.includes(o.id))?.id ?? ""}
                      onChange={(e) => pickOption(line, opts.map((o) => o.id), e.target.value)}>
                      <option value="">{group}: geen keuze</option>
                      {opts.map((o) => <option key={o.id} value={o.id}>{group}: {o.name}{Number(o.price_delta) !== 0 ? ` (${Number(o.price_delta) > 0 ? "+" : "-"}${euro(Math.abs(Number(o.price_delta)))})` : ""}</option>)}
                    </select>
                  ))}
                  <Input className="h-12" placeholder="Opmerking" maxLength={200} value={line.note} onChange={(e) => update(line.key, { note: e.target.value })} />
                </li>
              );
            })}
          </ul>
        )}
        <Button className="h-14 text-lg" disabled={!lines.length || busy} onClick={() => void submit()}>
          Bestelling plaatsen ({lines.reduce((n, l) => n + l.quantity, 0)})
        </Button>
        {menu.isLoading && <p className="text-muted-foreground">Menu laden…</p>}
        {menu.isError && <p className="text-destructive">Het menu kon niet geladen worden. Probeer opnieuw.</p>}
        {(menu.data?.categories ?? []).map((cat) => (
          <section key={cat.id} className="space-y-2">
            <h3 className="text-lg font-bold">{cat.name}</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cat.items.map((item) => (
                <button key={item.id} type="button" disabled={!item.orderable} onClick={() => add(item)}
                  className="min-h-16 rounded-xl border border-border bg-card p-3 text-left disabled:opacity-40">
                  <span className="block font-semibold">{item.name}</span>
                  <span className="text-sm text-muted-foreground">{item.orderable ? euro(item.price) : "Uitverkocht"}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </SheetContent>
    </Sheet>
  );
}
