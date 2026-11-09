import { AlertTriangle } from "lucide-react";
import { formatQty } from "../logic";
import type { InventoryItem } from "../types";

export function LowStockAlert({ items }: { items: InventoryItem[] }) {
  if (!items.length) return null;
  return (
    <div role="alert" className="flex gap-3 rounded-2xl border border-warning bg-warning/10 p-4">
      <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-warning" aria-hidden />
      <div>
        <p className="font-semibold">
          {items.length === 1 ? "1 item heeft" : `${items.length} items hebben`} een lage voorraad
        </p>
        <p className="text-sm text-muted-foreground">
          {items.map((i) => `${i.name} (${formatQty(i.current_stock, i.unit)})`).join(" · ")}
        </p>
      </div>
    </div>
  );
}
