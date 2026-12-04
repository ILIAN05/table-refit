import type { Menu, VisitRound } from "@/features/guest/types";
import type { OrderStatus, Station, Ticket } from "./api";

const ACTIVE_STATUSES: ReadonlySet<OrderStatus> = new Set(["new", "in_preparation", "ready"]);

/** Extracts the 1-based table number from a demo token such as "demo-t01". */
export function tableNumberFromToken(token: string): number {
  const match = /^demo-t(\d+)$/.exec(token);
  const parsed = match?.[1] ? Number.parseInt(match[1], 10) : Number.NaN;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

/** Maps guest visit rounds (plus local demo preview status clicks) to active kitchen tickets. */
export function roundsToPreviewTickets(
  rounds: readonly VisitRound[],
  tableNumber: number,
  overrides: Readonly<Record<string, OrderStatus>>,
): Ticket[] {
  return [...rounds]
    .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
    .flatMap((round) => {
      const status = overrides[round.order_id] ?? round.status;
      if (!ACTIVE_STATUSES.has(status)) return [];
      return [
        {
          id: round.order_id,
          status,
          created_at: round.created_at,
          round_number: round.round_number,
          table_number: tableNumber,
          items: round.items.map((item, index) => ({
            id: `${round.order_id}-${index}`,
            menu_item_id: item.menu_item_id,
            name: item.name,
            quantity: item.quantity,
            note: item.note,
            options: item.options.map((opt) => opt.name).filter(Boolean),
          })),
        },
      ];
    });
}

/** Builds a menu_item_id -> station lookup from the guest menu categories. */
export function buildStationLookup(
  menu: Menu | undefined,
): (menuItemId: string) => Station | undefined {
  const map = new Map<string, Station>();
  for (const cat of menu?.categories ?? []) {
    const station: Station = cat.station === "bar" ? "bar" : "kitchen";
    for (const item of cat.items) map.set(item.id, station);
  }
  return (menuItemId: string) => map.get(menuItemId);
}

/** Proportional scale factor for fitting a 3-column kitchen canvas inside a narrower column. */
export function computeTabletScale(containerWidth: number, baseWidth = 1040): number {
  if (containerWidth <= 0) return 0.75;
  return Math.min(1, Math.max(0.45, containerWidth / baseWidth));
}
