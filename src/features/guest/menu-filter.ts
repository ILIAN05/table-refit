import type { Lang, Menu, MenuCategory } from "./types";
import { tr } from "./useGuestLang";

/** Hide items containing any selected allergen, and items not matching the search text. */
export function filterMenu(menu: Menu, search: string, excluded: string[], lang: Lang): MenuCategory[] {
  const q = search.trim().toLowerCase();
  return menu.categories
    .map((c) => ({
      ...c,
      items: c.items.filter((i) => {
        if (i.allergens.some((a) => excluded.includes(a))) return false;
        if (!q) return true;
        const hay = `${tr(i, "name", lang)} ${tr(i, "description", lang)} ${i.name}`.toLowerCase();
        return hay.includes(q);
      }),
    }))
    .filter((c) => c.items.length > 0);
}
