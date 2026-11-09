import { useMemo } from "react";
import { useMovements } from "../hooks";
import { formatQty } from "../logic";
import { REASON_LABEL } from "../texts";
import type { InventoryItem } from "../types";

type Props = {
  restaurantId: string;
  items: InventoryItem[];
  itemId: string | null;
  onItemChange: (itemId: string | null) => void;
};

const dateTime = new Intl.DateTimeFormat("nl-BE", { dateStyle: "short", timeStyle: "short" });

export function MovementsTab({ restaurantId, items, itemId, onItemChange }: Props) {
  const movements = useMovements(restaurantId, itemId);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const sorted = useMemo(
    () => [...items].sort((a, b) => a.name.localeCompare(b.name, "nl")),
    [items],
  );

  return (
    <div className="space-y-4">
      <select
        aria-label="Filter op voorraaditem"
        className="h-12 w-full rounded-xl border border-border bg-card px-3 text-base sm:w-80"
        value={itemId ?? ""}
        onChange={(e) => onItemChange(e.target.value || null)}
      >
        <option value="">Alle items</option>
        {sorted.map((i) => (
          <option key={i.id} value={i.id}>
            {i.name}
          </option>
        ))}
      </select>
      {movements.isLoading && <p className="text-muted-foreground">Laden…</p>}
      {movements.data?.length === 0 && (
        <p className="text-muted-foreground">Nog geen bewegingen.</p>
      )}
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {(movements.data ?? []).map((m) => {
          const item = byId.get(m.inventory_item_id);
          return (
            <li key={m.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3">
              <span className="w-28 text-sm text-muted-foreground">
                {dateTime.format(new Date(m.created_at))}
              </span>
              <span className="mr-auto font-semibold">{item?.name ?? "Onbekend item"}</span>
              <span className="text-sm text-muted-foreground">{REASON_LABEL[m.reason]}</span>
              <span className={`w-24 text-right font-bold ${m.delta < 0 ? "text-warning" : ""}`}>
                {m.delta > 0 ? "+" : ""}
                {formatQty(m.delta, item?.unit)}
              </span>
              {m.note && <p className="w-full text-sm text-muted-foreground">{m.note}</p>}
            </li>
          );
        })}
      </ul>
      {movements.data?.length === 200 && (
        <p className="text-sm text-muted-foreground">
          Enkel de laatste 200 bewegingen worden getoond.
        </p>
      )}
    </div>
  );
}
