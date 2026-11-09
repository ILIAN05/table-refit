import { parsePrice } from "./menu-logic";
import type { MenuOption } from "./menu-types";

export type OptionRow = { key: string; id?: string | undefined; name: string; name_fr: string; name_en: string; delta: string };
export type OptionGroup = { key: string; name: string; name_fr: string; name_en: string; options: OptionRow[] };

const k = () => crypto.randomUUID();

export function toGroups(options: MenuOption[]): OptionGroup[] {
  const groups: OptionGroup[] = [];
  for (const o of options) {
    let g = groups.find((x) => x.name === o.group_name);
    if (!g) {
      g = { key: k(), name: o.group_name, name_fr: o.group_name_fr ?? "", name_en: o.group_name_en ?? "", options: [] };
      groups.push(g);
    }
    g.options.push({ key: k(), id: o.id, name: o.name, name_fr: o.name_fr ?? "", name_en: o.name_en ?? "", delta: String(o.price_delta).replace(".", ",") });
  }
  return groups;
}

export const newGroup = (): OptionGroup => ({ key: k(), name: "", name_fr: "", name_en: "", options: [newOption()] });
export const newOption = (): OptionRow => ({ key: k(), name: "", name_fr: "", name_en: "", delta: "0" });

/** Flattens groups to the RPC shape; existing ids are kept so options are updated in place. Null when a delta is invalid. */
export function fromGroups(groups: OptionGroup[]): MenuOption[] | null {
  const out: MenuOption[] = [];
  for (const g of groups) {
    for (const o of g.options) {
      const delta = parsePrice(o.delta || "0", true);
      if (delta === null) return null;
      out.push({
        id: o.id, group_name: g.name.trim(), group_name_fr: g.name_fr.trim() || null, group_name_en: g.name_en.trim() || null,
        name: o.name.trim(), name_fr: o.name_fr.trim() || null, name_en: o.name_en.trim() || null, price_delta: delta,
      });
    }
  }
  return out;
}
