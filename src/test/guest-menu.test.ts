import { describe, expect, it } from "vitest";
import { filterMenu } from "@/features/guest/menu-filter";
import { cartTotal } from "@/features/guest/cart";
import type { Menu, MenuItem } from "@/features/guest/types";

const item = (id: string, name: string, price: number, allergens: string[]): MenuItem => ({
  id, name, name_fr: null, name_en: `${name} EN`, description: null, description_fr: null, description_en: null,
  price, image_url: null, allergens, orderable: true,
  options: id === "steak" ? [{ id: "extra", name: "Extra saus", name_fr: null, name_en: null, group_name: "Extra", group_name_fr: null, group_name_en: null, price_delta: 1.5 }] : [],
});

const menu: Menu = {
  categories: [{ id: "c", name: "Hoofd", name_fr: null, name_en: null, station: "kitchen",
    items: [item("steak", "Steak frites", 26, []), item("vol", "Vol-au-vent", 20, ["gluten", "milk"])] }],
};

describe("guest menu", () => {
  it("hides items containing a selected allergen", () => {
    const names = filterMenu(menu, "", ["milk"], "nl")[0]!.items.map((i) => i.id);
    expect(names).toEqual(["steak"]);
  });

  it("searches in the chosen language", () => {
    expect(filterMenu(menu, "frites en", [], "en")[0]!.items.map((i) => i.id)).toEqual(["steak"]);
  });

  it("totals the cart including option price deltas", () => {
    const total = cartTotal(
      [{ key: "a", menuItemId: "steak", quantity: 2, note: "", optionIds: ["extra"] },
       { key: "b", menuItemId: "vol", quantity: 1, note: "", optionIds: [] }],
      menu,
    );
    expect(total).toBe(75);
  });
});
