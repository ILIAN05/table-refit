import { useLowStockCount } from "../hooks";

/** Small counter next to "Voorraad" in the dashboard navigation. */
export function LowStockNavBadge({ restaurantId }: { restaurantId: string }) {
  const count = useLowStockCount(restaurantId);
  if (!count) return null;
  return (
    <span
      className="ml-2 rounded-full bg-warning px-2 py-0.5 text-sm font-bold text-warning-foreground"
      aria-label={`${count} items met lage voorraad`}
    >
      {count}
    </span>
  );
}
