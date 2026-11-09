import type { MenuCategory, MenuItem, MenuOption } from "./menu-types";

const blank = (v: string | null | undefined) => !v || !v.trim();

/** Languages (fr/en) with a missing translation; NL is the fallback for guests. */
export function missingLangs(nl: Array<string | null>, fr: Array<string | null>, en: Array<string | null>): Array<"fr" | "en"> {
  const out: Array<"fr" | "en"> = [];
  const need = nl.map((v) => !blank(v));
  if (need.some((n, i) => n && blank(fr[i]))) out.push("fr");
  if (need.some((n, i) => n && blank(en[i]))) out.push("en");
  return out;
}

export const categoryMissing = (c: Pick<MenuCategory, "name" | "name_fr" | "name_en">) =>
  missingLangs([c.name], [c.name_fr], [c.name_en]);

export function itemMissing(i: Pick<MenuItem, "name" | "name_fr" | "name_en" | "description" | "description_fr" | "description_en"> & { options?: MenuOption[] }) {
  const opts = i.options ?? [];
  return missingLangs(
    [i.name, i.description, ...opts.flatMap((o) => [o.group_name, o.name])],
    [i.name_fr, i.description_fr, ...opts.flatMap((o) => [o.group_name_fr, o.name_fr])],
    [i.name_en, i.description_en, ...opts.flatMap((o) => [o.group_name_en, o.name_en])],
  );
}

/** Parses "12,50" / "12.5" / "-1" to cents-exact number, or null when invalid. */
export function parsePrice(input: string, allowNegative = false): number | null {
  const s = input.trim().replace(",", ".");
  if (!/^-?\d{1,3}(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  if (!allowNegative && n < 0) return null;
  return Math.round(n * 100) / 100;
}

export const formatPrice = (n: number) => n.toFixed(2).replace(".", ",");

/** Moves an id within a list (for drag-and-drop and up/down buttons). */
export function moveId(ids: string[], from: string, to: string): string[] {
  const a = ids.indexOf(from);
  const b = ids.indexOf(to);
  if (a < 0 || b < 0 || a === b) return ids;
  const next = [...ids];
  next.splice(a, 1);
  next.splice(b, 0, from);
  return next;
}

/** Lowest-risk price check mirrored from the server: base price + chosen deltas must stay >= 0. */
export function cheapestCombination(price: number, options: MenuOption[]): number {
  const groups = new Map<string, number>();
  for (const o of options) groups.set(o.group_name, Math.min(groups.get(o.group_name) ?? 0, o.price_delta));
  return Math.round((price + [...groups.values()].reduce((s, v) => s + v, 0)) * 100) / 100;
}
