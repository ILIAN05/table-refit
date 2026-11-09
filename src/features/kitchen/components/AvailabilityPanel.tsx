import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import type { KitchenMenuItem } from "../api";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  items: KitchenMenuItem[];
  onToggle: (id: string, available: boolean) => void;
};

export function AvailabilityPanel({ open, onOpenChange, items, onToggle }: Props) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="text-2xl">Uitverkocht</SheetTitle>
          <SheetDescription>Zet een gerecht uit om het voor gasten onbestelbaar te maken.</SheetDescription>
        </SheetHeader>
        <ul className="divide-y divide-border px-4 pb-6">
          {items.map((i) => {
            const orderable = i.available && !i.sold_out;
            return (
              <li key={i.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className={`text-lg font-semibold ${orderable ? "text-foreground" : "text-muted-foreground line-through"}`}>{i.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {i.category}
                    {i.sold_out && " · op (voorraad)"}
                  </p>
                </div>
                <Switch checked={i.available} onCheckedChange={(v) => onToggle(i.id, v)} aria-label={`${i.name} beschikbaar`} className="scale-125" />
              </li>
            );
          })}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
