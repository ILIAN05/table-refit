import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatQty, isEmpty, isLowStock } from "../logic";
import type { InventoryItem, MovementMode } from "../types";

type Props = {
  item: InventoryItem;
  onMove: (mode: MovementMode) => void;
  onEdit: () => void;
  onHistory: () => void;
  onArchive: () => void;
};

export function StockItemRow({ item, onMove, onEdit, onHistory, onArchive }: Props) {
  const low = isLowStock(item);
  const empty = isEmpty(item);
  return (
    <li
      className={`flex flex-wrap items-center gap-2 rounded-2xl border bg-card p-3 ${
        low || empty ? "border-warning" : "border-border"
      }`}
    >
      <div className="mr-auto min-w-40">
        <p className="text-xl font-bold">{item.name}</p>
        <p className="text-sm text-muted-foreground">
          <span className={low || empty ? "font-semibold text-warning" : "text-foreground"}>
            {formatQty(item.current_stock, item.unit)}
          </span>
          {item.low_stock_threshold > 0
            ? ` · waarschuwing vanaf ${formatQty(item.low_stock_threshold, item.unit)}`
            : " · geen waarschuwing ingesteld"}
          {empty ? " · op" : low ? " · lage voorraad" : ""}
        </p>
      </div>
      <Button className="h-12" onClick={() => onMove("delivery")}>
        Levering
      </Button>
      <Button variant="secondary" className="h-12" onClick={() => onMove("count")}>
        Telling
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-12 w-12"
            aria-label={`Meer acties voor ${item.name}`}
          >
            <MoreHorizontal className="h-5 w-5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl">
          <DropdownMenuItem className="h-11 text-base" onSelect={() => onMove("correction")}>
            Correctie (+/−)
          </DropdownMenuItem>
          <DropdownMenuItem className="h-11 text-base" onSelect={onEdit}>
            Bewerken
          </DropdownMenuItem>
          <DropdownMenuItem className="h-11 text-base" onSelect={onHistory}>
            Historiek
          </DropdownMenuItem>
          <DropdownMenuItem className="h-11 text-base text-destructive" onSelect={onArchive}>
            Archiveren
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </li>
  );
}
