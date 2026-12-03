import { describe, expect, it } from "vitest";
import { SAMPLE_CSV, countSelectedImport, parseMenuImport } from "@/features/dashboard/menu-import";

describe("menu bulk import", () => {
  it("parses JSON wrapped in markdown code fences with allergens, options and translations", () => {
    const raw = `Hier is het menu:
\`\`\`json
{
  "categories": [
    {
      "name": "Voorgerechten",
      "name_fr": "Entrées",
      "station": "kitchen",
      "items": [
        {
          "name": "Kaaskroketten",
          "price": "€ 14,50",
          "description": "Met peterselie",
          "allergens": ["Gluten", "Melk", "eieren", "onbekend"],
          "options": [
            { "group_name": "Extra", "name": "Brood", "price_delta": 2 }
          ]
        }
      ]
    }
  ]
}
\`\`\``;
    const plan = parseMenuImport(raw);
    expect(plan.errors).toEqual([]);
    expect(plan.format).toBe("json");
    expect(plan.categories).toHaveLength(1);
    const item = plan.categories[0]!.items[0]!;
    expect(item.draft.price).toBe(14.5);
    expect(item.draft.allergens).toEqual(["gluten", "milk", "eggs"]);
    expect(item.options).toHaveLength(1);
    expect(item.warnings[0]).toContain("onbekend");
    expect(item.selected).toBe(true);
  });

  it("parses Belgian semicolon CSV with decimal commas and detects bar station", () => {
    const plan = parseMenuImport(SAMPLE_CSV);
    expect(plan.errors).toEqual([]);
    expect(plan.format).toBe("csv");
    expect(plan.categories.map((c) => [c.draft.name, c.draft.station])).toEqual([
      ["Dranken", "bar"],
      ["Voorgerechten", "kitchen"],
      ["Hoofdgerechten", "kitchen"],
    ]);
    expect(plan.categories[0]!.items[0]!.draft.price).toBe(3.2);
    expect(plan.categories[1]!.items[0]!.draft.allergens).toEqual(["gluten", "milk", "eggs"]);
    expect(countSelectedImport(plan)).toEqual({
      categories: 3,
      newCategories: 3,
      items: 3,
      errorItems: 0,
      warningItems: 0,
    });
  });

  it("reuses existing categories and unchecks duplicate items", () => {
    const plan = parseMenuImport(
      SAMPLE_CSV,
      [{ id: "cat-1", name: "dranken" }],
      [{ category_id: "cat-1", name: "Jupiler 25cl", archived_at: null }],
    );
    const drinks = plan.categories[0]!;
    expect(drinks.existingCategoryId).toBe("cat-1");
    expect(drinks.items[0]!.duplicate).toBe(true);
    expect(drinks.items[0]!.selected).toBe(false);
    expect(countSelectedImport(plan)).toEqual({
      categories: 2,
      newCategories: 2,
      items: 2,
      errorItems: 0,
      warningItems: 1,
    });
  });

  it("flags invalid prices and negative option totals", () => {
    const raw = JSON.stringify({
      categories: [
        {
          name: "Test",
          items: [
            { name: "Fout", price: -5 },
            {
              name: "Korting te groot",
              price: 3,
              options: [{ group_name: "Maat", name: "Klein", price_delta: -5 }],
            },
          ],
        },
      ],
    });
    const plan = parseMenuImport(raw);
    expect(plan.categories[0]!.items[0]!.errors.length).toBeGreaterThan(0);
    expect(plan.categories[0]!.items[0]!.selected).toBe(false);
    expect(plan.categories[0]!.items[1]!.errors[0]).toContain("onder €0");
    expect(countSelectedImport(plan).errorItems).toBe(2);
  });

  it("handles flat JSON item arrays grouped by category", () => {
    const raw = JSON.stringify([
      { category: "Bieren", name: "Duvel", price: 4.8 },
      { category: "Bieren", name: "Chouffe", price: 5.0 },
    ]);
    const plan = parseMenuImport(raw);
    expect(plan.errors).toEqual([]);
    expect(plan.categories).toHaveLength(1);
    expect(plan.categories[0]!.draft.station).toBe("bar");
    expect(plan.categories[0]!.items).toHaveLength(2);
  });

  it("parses comma CSV with Hoofdcategorie, Subcategorie, Portie_of_Variant and Prijs_EUR", () => {
    const raw = [
      "Hoofdcategorie,Subcategorie,Naam,Beschrijving,Portie_of_Variant,Prijs_EUR",
      'Sharing,Algemeen,Seaweed Crackers,"Krokantje op basis van rijstpapier met zeewier, komkommer en sesamzaadjes",Standaard,"6,50"',
      'Sharing,Algemeen,Cassava Chips,,Standaard,"5,00"',
      'Dranken,Cocktails,Yuzu Spritz,"Fris aperitief",Glas,"11,50"',
      'Dranken,Cocktails,Yuzu Spritz,"Fris aperitief",Kan,"32,00"',
    ].join("\n");
    const plan = parseMenuImport(raw);
    expect(plan.errors).toEqual([]);
    expect(plan.categories).toHaveLength(2);
    expect(plan.categories[0]!.draft.name).toBe("Sharing");
    expect(plan.categories[0]!.items[0]!.draft.name).toBe("Seaweed Crackers");
    expect(plan.categories[0]!.items[0]!.draft.price).toBe(6.5);
    expect(plan.categories[0]!.items[1]!.draft.description).toBeNull();
    expect(plan.categories[1]!.draft.name).toBe("Dranken – Cocktails");
    expect(plan.categories[1]!.draft.station).toBe("bar");
    expect(plan.categories[1]!.items.map((i) => [i.draft.name, i.draft.price])).toEqual([
      ["Yuzu Spritz (Glas)", 11.5],
      ["Yuzu Spritz (Kan)", 32],
    ]);
  });
});
