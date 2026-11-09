import { describe, expect, it } from "vitest";
import { cheapestCombination, itemMissing, moveId, parsePrice } from "@/features/dashboard/menu-logic";
import { fromGroups, toGroups } from "@/features/dashboard/options-model";
import type { MenuOption } from "@/features/dashboard/menu-types";

const opt = (p: Partial<MenuOption>): MenuOption => ({
  group_name: "Cuisson", group_name_fr: "Cuisson", group_name_en: "Doneness", name: "Saignant", name_fr: "Saignant", name_en: "Rare", price_delta: 0, ...p,
});

describe("menu manager", () => {
  it("parses Dutch prices and rejects invalid ones", () => {
    expect(parsePrice("12,50")).toBe(12.5);
    expect(parsePrice("-1")).toBeNull();
    expect(parsePrice("-1,00", true)).toBe(-1);
    expect(parsePrice("1,234")).toBeNull();
  });

  it("flags missing FR/EN translations", () => {
    expect(itemMissing({ name: "Soep", name_fr: "Soupe", name_en: null, description: null, description_fr: null, description_en: null })).toEqual(["en"]);
  });

  it("keeps option ids when round-tripping through the editor", () => {
    const back = fromGroups(toGroups([opt({ id: "a" }), opt({ id: "b", name: "À point" })]));
    expect(back?.map((o) => o.id)).toEqual(["a", "b"]);
  });

  it("detects a negative total from option deltas", () => {
    expect(cheapestCombination(1, [opt({ price_delta: -2 }), opt({ price_delta: 0 })])).toBe(-1);
  });

  it("reorders ids", () => {
    expect(moveId(["a", "b", "c"], "c", "a")).toEqual(["c", "a", "b"]);
  });
});
