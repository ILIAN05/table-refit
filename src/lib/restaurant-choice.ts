/** Remembers which restaurant a user works in on this device (staff view, kitchen screen). */

export type RestaurantChoice = { id: string; name: string };

export function chooseRestaurant<T extends { id: string }>(
  options: T[],
  storageKey: string,
): T | null {
  if (!options.length) return null;
  let saved: string | null = null;
  try {
    saved = typeof window === "undefined" ? null : window.localStorage.getItem(storageKey);
  } catch {
    saved = null;
  }
  return options.find((o) => o.id === saved) ?? options[0]!;
}

export function rememberRestaurant(storageKey: string, id: string) {
  try {
    window.localStorage.setItem(storageKey, id);
  } catch {
    // storage blocked: the choice simply isn't remembered
  }
}

/** Unique restaurants from membership rows, sorted by name. */
export function uniqueRestaurants(
  rows: { restaurant_id: string; restaurants: { name: string } | null }[],
): RestaurantChoice[] {
  const map = new Map<string, string>();
  for (const r of rows) map.set(r.restaurant_id, r.restaurants?.name ?? "");
  return [...map]
    .map(([id, name]) => ({ id, name }))
    .sort((a, b) => a.name.localeCompare(b.name, "nl"));
}
