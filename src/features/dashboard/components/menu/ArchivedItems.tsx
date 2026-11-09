import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { MenuActions } from "../../menu-hooks";
import type { MenuItem } from "../../menu-types";

type Props = { items: MenuItem[]; isOwner: boolean; actions: MenuActions; onDelete: (item: MenuItem) => void };

export function ArchivedItems({ items, isOwner, actions, onDelete }: Props) {
  const [open, setOpen] = useState(false);
  if (!items.length) return null;
  return (
    <section className="rounded-3xl border border-border p-3">
      <Button variant="ghost" className="h-12 w-full justify-between text-lg" onClick={() => setOpen((o) => !o)}>
        Gearchiveerd ({items.length}) <span>{open ? "▲" : "▼"}</span>
      </Button>
      {open && (
        <ul className="mt-2 space-y-2">
          {items.map((i) => (
            <li key={i.id} className="flex items-center gap-2 rounded-2xl bg-card p-3">
              <span className="flex-1 font-semibold">{i.name}</span>
              <Button variant="secondary" className="h-12" onClick={() => actions.archive.mutate({ id: i.id, archived: false })}>Terugzetten</Button>
              {isOwner && <Button variant="outline" className="h-12" onClick={() => onDelete(i)}>Verwijderen</Button>}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm text-muted-foreground">Gearchiveerde gerechten zijn onzichtbaar voor gasten. Oude bestellingen blijven ongewijzigd.</p>
    </section>
  );
}
