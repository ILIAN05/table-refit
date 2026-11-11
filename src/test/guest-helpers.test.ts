import { describe, expect, it } from "vitest";
import { lineKey } from "@/features/guest/cart";
import { tr } from "@/features/guest/useGuestLang";

describe("cart line identity", () => {
  it("sorts option ids without mutating the selection", () => {
    const ids = ["b", "a"];
    expect(lineKey("dish", ids, "note")).toBe("dish|a,b|note");
    expect(ids).toEqual(["b", "a"]);
    expect(lineKey("dish", ["a", "b"], "note")).toBe(lineKey("dish", ids, "note"));
  });
  it("trims notes but preserves meaningful differences", () => {
    expect(lineKey("dish", [], "  zonder zout \n")).toBe("dish||zonder zout");
    expect(lineKey("dish", [], "zonder zout")).not.toBe(lineKey("dish", [], "met zout"));
  });
});

describe("Dutch translation fallback", () => {
  it("uses NL when French is missing", () => {
    expect(tr({ name: "Frieten", name_fr: null }, "name", "fr")).toBe("Frieten");
  });
  it("uses NL when English is empty", () => {
    expect(tr({ name: "Frieten", name_en: "" }, "name", "en")).toBe("Frieten");
  });
  it("uses the available translation and keeps Dutch for NL", () => {
    const dish = { name: "Frieten", name_fr: "Frites", name_en: "Fries" };
    expect(tr(dish, "name", "fr")).toBe("Frites");
    expect(tr(dish, "name", "en")).toBe("Fries");
    expect(tr(dish, "name", "nl")).toBe("Frieten");
  });
});