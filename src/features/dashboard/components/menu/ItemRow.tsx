import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatPrice, itemMissing } from "../../menu-logic";
import type { MenuItem } from "../../menu-types";
import { MissingBadge } from "./MissingBadge";

type Props = { item: MenuItem; handle: ReactNode; onEdit: () => void; onAvailable: (v: boolean) => void; onArchive: () => void };

export function ItemRow({ item, handle, onEdit, onAvailable, onArchive }: Props) {
  return (
    <div className="flex items-center gap-2 rounded-2xl bg-card p-2">
      {handle}
      <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
        {item.image_url && <img src={item.image_url} alt="" className="h-full w-full object-cover" />}
      </div>
      <button type="button" className="min-w-0 flex-1 text-left" onClick={onEdit}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="truncate text-lg font-semibold">{item.name}</span>
          <MissingBadge langs={itemMissing(item)} />
          {item.sold_out && <span className="rounded-lg bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground">Uitverkocht</span>}
        </div>
        <div className="text-sm text-muted-foreground">
          € {formatPrice(item.price)}
          {item.allergens.length > 0 && ` · ${item.allergens.length} allergenen`}
          {item.options.length > 0 && ` · ${item.options.length} opties`}
        </div>
      </button>
      <label className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
        <Switch checked={item.available} onCheckedChange={onAvailable} aria-label="Beschikbaar" />
        Beschikbaar
      </label>
      <Button variant="ghost" className="h-12" onClick={onArchive}>Archiveren</Button>
    </div>
  );
}
