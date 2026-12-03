import { ALLERGENS } from "@/features/guest/i18n-data";
import { cheapestCombination, parsePrice } from "./menu-logic";
import type { CategoryDraft, ItemDraft, MenuCategory, MenuItem, MenuOption, Station } from "./menu-types";

export const MENU_IMPORT_PROMPT = `Zet deze menukaart om naar geldige JSON voor Table ReFit. Geef ENKEL de JSON terug, zonder uitleg ervoor of erna.

Regels:
- Categorienaam max. 60 tekens, gerechtnaam max. 80 tekens, beschrijving max. 500 tekens, optie/groep max. 40 tekens.
- "station" is "bar" voor dranken/bieren/wijnen/koffie/cocktails en "kitchen" voor gerechten/desserts.
- "price" is een getal in euro (bv. 14.5), incl. btw.
- Voeg "name_fr", "name_en", "description_fr", "description_en" toe als vertalingen (of null als niet nodig).
- "allergens": gebruik enkel deze EU-codes waar zeker van toepassing: gluten, crustaceans, eggs, fish, peanuts, soybeans, milk, nuts, celery, mustard, sesame, sulphites, lupin, molluscs.
- "options": optioneel, bv. bakwijze of extra saus, met "group_name", "name" en "price_delta" (getal, 0 als gratis).

Formaat:
{
  "categories": [
    {
      "name": "Voorgerechten",
      "name_fr": "Entrées",
      "name_en": "Starters",
      "station": "kitchen",
      "items": [
        {
          "name": "Kaaskroketten (2 st.)",
          "name_fr": "Croquettes au fromage (2 pcs)",
          "name_en": "Cheese croquettes (2 pcs)",
          "description": "Huisgemaakt met oud Brugge en gefrituurde peterselie",
          "description_fr": "Fait maison au vieux Bruges et persil frit",
          "description_en": "Homemade with aged Bruges cheese and fried parsley",
          "price": 14.5,
          "allergens": ["gluten", "milk", "eggs"],
          "options": [
            { "group_name": "Extra", "name": "Extra brood", "price_delta": 2.0 }
          ]
        }
      ]
    }
  ]
}`;

export const SAMPLE_CSV = [
  "categorie;station;naam;prijs;beschrijving;allergenen;naam_fr;naam_en",
  "Dranken;bar;Jupiler 25cl;3,20;Tapbier;gluten;Jupiler 25cl;Jupiler 25cl",
  "Voorgerechten;kitchen;Kaaskroketten;14,50;Huisgemaakt (2 stuks);gluten,milk,eggs;Croquettes au fromage;Cheese croquettes",
  "Hoofdgerechten;kitchen;Stoofvlees met frietjes;23,00;Bereid met bruin bier;gluten,mustard;Carbonnade flamande;Flemish beef stew",
].join("\n");

export type ImportItemDraft = {
  key: string;
  draft: Omit<ItemDraft, "category_id">;
  options: MenuOption[];
  selected: boolean;
  duplicate: boolean;
  errors: string[];
  warnings: string[];
};

export type ImportCategoryDraft = {
  key: string;
  draft: CategoryDraft;
  existingCategoryId: string | null;
  items: ImportItemDraft[];
  errors: string[];
};

export type MenuImportPlan = {
  format: "json" | "csv";
  categories: ImportCategoryDraft[];
  errors: string[];
  warnings: string[];
};

const ALLERGEN_SET = new Set<string>(ALLERGENS);

const ALLERGEN_ALIASES: Record<string, (typeof ALLERGENS)[number]> = {
  gluten: "gluten",
  tarwe: "gluten",
  wheat: "gluten",
  blé: "gluten",
  crustaceans: "crustaceans",
  schaaldieren: "crustaceans",
  crustaces: "crustaceans",
  crustacés: "crustaceans",
  garnalen: "crustaceans",
  eggs: "eggs",
  egg: "eggs",
  ei: "eggs",
  eieren: "eggs",
  oeuf: "eggs",
  oeufs: "eggs",
  œuf: "eggs",
  œufs: "eggs",
  fish: "fish",
  vis: "fish",
  poisson: "fish",
  peanuts: "peanuts",
  peanut: "peanuts",
  pinda: "peanuts",
  "pinda's": "peanuts",
  pindas: "peanuts",
  arachides: "peanuts",
  soybeans: "soybeans",
  soy: "soybeans",
  soja: "soybeans",
  milk: "milk",
  melk: "milk",
  lactose: "milk",
  zuivel: "milk",
  lait: "milk",
  nuts: "nuts",
  noten: "nuts",
  notenmix: "nuts",
  "fruits à coque": "nuts",
  "fruits a coque": "nuts",
  celery: "celery",
  selder: "celery",
  selderij: "celery",
  celeri: "celery",
  céleri: "celery",
  mustard: "mustard",
  mosterd: "mustard",
  moutarde: "mustard",
  sesame: "sesame",
  sesam: "sesame",
  sésame: "sesame",
  sulphites: "sulphites",
  sulfites: "sulphites",
  sulfiet: "sulphites",
  sulfieten: "sulphites",
  lupin: "lupin",
  lupine: "lupin",
  molluscs: "molluscs",
  mollusks: "molluscs",
  weekdieren: "molluscs",
  mollusques: "molluscs",
};

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

function str(v: unknown): string {
  return typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "";
}

function optStr(v: unknown): string | null {
  const s = str(v);
  return s ? s : null;
}

function parseStation(v: unknown, categoryName = ""): Station {
  const s = norm(str(v));
  if (s === "bar" || s === "drank" || s === "dranken" || s === "drinks" || s === "boissons") {
    return "bar";
  }
  if (s === "kitchen" || s === "keuken" || s === "cuisine" || s === "food") return "kitchen";
  const cat = norm(categoryName);
  if (
    /\b(drank|dranken|bier|bieren|wijn|wijnen|cocktail|cocktails|mocktail|mocktails|aperitief|aperitieven|digestief|digestieven|koffie|thee|frisdrank|frisdranken|soft|softs|bar|drinks|boissons|limonade|limonades|sap|sappen|water|waters|gin|cava|champagne|prosecco|spirits|alcoholvrij|non-alcohol|kombucha)\b/.test(
      cat,
    )
  ) {
    return "bar";
  }
  return "kitchen";
}

function parseFlexiblePrice(v: unknown, allowNegative = false): number | null {
  if (typeof v === "number" && Number.isFinite(v)) {
    const rounded = Math.round(v * 100) / 100;
    if (!allowNegative && rounded < 0) return null;
    if (Math.abs(rounded) > (allowNegative ? 100 : 999.99)) return null;
    return rounded;
  }
  const raw = str(v)
    .replace(/[€$]/g, "")
    .replace(/\bEUR\b/gi, "")
    .trim();
  if (!raw) return null;
  const parsed = parsePrice(raw, allowNegative);
  if (parsed === null) return null;
  if (allowNegative && Math.abs(parsed) > 100) return null;
  return parsed;
}

function parseAllergens(v: unknown): { codes: string[]; unknown: string[] } {
  const list = Array.isArray(v)
    ? v.map((x) => str(x)).filter(Boolean)
    : str(v)
        .split(/[,;|/]/)
        .map((x) => x.trim())
        .filter(Boolean);
  const codes: string[] = [];
  const unknown: string[] = [];
  for (const entry of list) {
    const key = norm(entry);
    if (!key || key === "-" || key === "geen" || key === "none") continue;
    const mapped = ALLERGEN_SET.has(key) ? key : ALLERGEN_ALIASES[key];
    if (mapped) {
      if (!codes.includes(mapped)) codes.push(mapped);
    } else {
      unknown.push(entry);
    }
  }
  return { codes, unknown };
}

function parseOptions(raw: unknown, errors: string[]): MenuOption[] {
  if (!raw) return [];
  const entries = Array.isArray(raw) ? raw : [];
  const out: MenuOption[] = [];
  const groups = new Map<string, number>();

  for (const entry of entries) {
    if (!entry || typeof entry !== "object") continue;
    const o = entry as Record<string, unknown>;
    const groupName = str(o["group_name"] ?? o["group"] ?? o["groep"] ?? "Optie");
    const name = str(o["name"] ?? o["naam"]);
    if (!groupName || !name) {
      errors.push("Een optie mist een groep of naam.");
      continue;
    }
    if (groupName.length > 40 || name.length > 40) {
      errors.push(`Optie "${name}" is te lang (max. 40 tekens).`);
      continue;
    }
    const deltaRaw = o["price_delta"] ?? o["delta"] ?? o["meerprijs"] ?? 0;
    const delta = parseFlexiblePrice(deltaRaw, true);
    if (delta === null) {
      errors.push(`Meerprijs bij optie "${name}" is ongeldig (-100 tot 100).`);
      continue;
    }
    const count = (groups.get(groupName) ?? 0) + 1;
    groups.set(groupName, count);
    if (groups.size > 10 || count > 20) {
      errors.push("Te veel opties (max. 10 groepen, 20 per groep).");
      continue;
    }
    out.push({
      group_name: groupName,
      group_name_fr: optStr(o["group_name_fr"]),
      group_name_en: optStr(o["group_name_en"]),
      name,
      name_fr: optStr(o["name_fr"]),
      name_en: optStr(o["name_en"]),
      price_delta: delta,
    });
  }
  return out;
}

function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  const fence = /```(?:json|csv)?\s*([\s\S]*?)```/i.exec(trimmed);
  return fence?.[1]?.trim() ?? trimmed;
}

function tryExtractJson(raw: string): unknown | null {
  const cleaned = stripCodeFences(raw);
  if (!cleaned.startsWith("{") && !cleaned.startsWith("[")) {
    const startObj = cleaned.indexOf("{");
    const startArr = cleaned.indexOf("[");
    const start =
      startObj >= 0 && startArr >= 0 ? Math.min(startObj, startArr) : Math.max(startObj, startArr);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/** RFC 4180 CSV/TSV parser supporting quoted values and custom delimiter. */
function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.trim().length > 0)) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c.trim().length > 0)) rows.push(row);
  return rows;
}

function detectDelimiter(headerLine: string): string {
  const candidates = [";", "\t", ","];
  let best = ";";
  let bestCount = -1;
  for (const d of candidates) {
    const count = headerLine.split(d).length - 1;
    if (count > bestCount) {
      best = d;
      bestCount = count;
    }
  }
  return best;
}

type RawCategory = {
  name: string;
  name_fr: string | null;
  name_en: string | null;
  station: Station;
  active: boolean;
  items: Record<string, unknown>[];
};

function normalizeJsonInput(parsed: unknown): { categories: RawCategory[]; error?: string } {
  const toCat = (c: Record<string, unknown>): RawCategory => {
    const name = str(c["name"] ?? c["naam"] ?? c["category"] ?? c["categorie"]);
    const rawItems = Array.isArray(c["items"] ?? c["gerechten"])
      ? ((c["items"] ?? c["gerechten"]) as Record<string, unknown>[])
      : [];
    return {
      name,
      name_fr: optStr(c["name_fr"] ?? c["naam_fr"]),
      name_en: optStr(c["name_en"] ?? c["naam_en"]),
      station: parseStation(c["station"], name),
      active: c["active"] !== false,
      items: rawItems.filter((x): x is Record<string, unknown> => !!x && typeof x === "object"),
    };
  };

  if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>;
    const list = obj["categories"] ?? obj["categorieen"] ?? obj["categorieën"] ?? obj["menu"];
    if (Array.isArray(list)) {
      return {
        categories: list
          .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
          .map(toCat),
      };
    }
    return { categories: [], error: 'JSON moet een veld "categories" (lijst) bevatten.' };
  }

  if (Array.isArray(parsed)) {
    const objects = parsed.filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
    if (objects.length === 0) return { categories: [], error: "De JSON-lijst is leeg." };
    const first = objects[0]!;
    if (Array.isArray(first["items"] ?? first["gerechten"])) {
      return { categories: objects.map(toCat) };
    }
    // Flat array of items grouped by category field
    const byCat = new Map<string, RawCategory>();
    for (const item of objects) {
      const catName = str(item["category"] ?? item["categorie"]) || "Algemeen";
      const key = norm(catName);
      const existing = byCat.get(key);
      if (existing) {
        existing.items.push(item);
      } else {
        byCat.set(key, {
          name: catName,
          name_fr: optStr(item["category_fr"] ?? item["categorie_fr"]),
          name_en: optStr(item["category_en"] ?? item["categorie_en"]),
          station: parseStation(item["station"], catName),
          active: true,
          items: [item],
        });
      }
    }
    return { categories: [...byCat.values()] };
  }

  return { categories: [], error: "Ongeldig JSON-formaat." };
}

const CSV_HEADER_MAP: Record<string, string> = {
  categorie: "category",
  category: "category",
  categorie_nl: "category",
  category_nl: "category",
  hoofdcategorie: "category",
  main_category: "category",
  rubriek: "category",
  groep: "category",
  group: "category",
  subcategorie: "subcategory",
  subcategory: "subcategory",
  sub_category: "subcategory",
  subgroep: "subcategory",
  categorie_fr: "category_fr",
  category_fr: "category_fr",
  categorie_en: "category_en",
  category_en: "category_en",
  station: "station",
  afdeling: "station",
  keuken_bar: "station",
  naam: "name",
  naam_nl: "name",
  gerecht: "name",
  item: "name",
  name: "name",
  name_nl: "name",
  titel: "name",
  title: "name",
  product: "name",
  artikel: "name",
  dish: "name",
  naam_fr: "name_fr",
  name_fr: "name_fr",
  naam_en: "name_en",
  name_en: "name_en",
  beschrijving: "description",
  beschrijving_nl: "description",
  omschrijving: "description",
  description: "description",
  description_nl: "description",
  uitleg: "description",
  details: "description",
  ingredienten: "description",
  beschrijving_fr: "description_fr",
  description_fr: "description_fr",
  beschrijving_en: "description_en",
  description_en: "description_en",
  prijs: "price",
  price: "price",
  bedrag: "price",
  tarief: "price",
  portie_of_variant: "variant",
  portie: "variant",
  variant: "variant",
  maat: "variant",
  size: "variant",
  formaat: "variant",
  eenheid: "variant",
  allergenen: "allergens",
  allergens: "allergens",
  allergeen: "allergens",
  allergen: "allergens",
  beschikbaar: "available",
  available: "available",
  actief: "available",
  active: "available",
};

function mapCsvHeader(rawHeader: string): string {
  const key = rawHeader
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");
  if (CSV_HEADER_MAP[key]) return CSV_HEADER_MAP[key];
  if (key.startsWith("prijs") || key.startsWith("price")) return "price";
  if (key.includes("subcat")) return "subcategory";
  if (key.includes("categor")) return "category";
  if (key.includes("variant") || key.includes("portie")) return "variant";
  return key;
}

const GENERIC_SUBCAT = new Set(["algemeen", "general", "standaard", "standard", "overig", "overige", "-"]);
const GENERIC_VARIANT = new Set(["standaard", "standard", "normaal", "normal", "default", "basis", "-"]);

function normalizeCsvInput(raw: string): { categories: RawCategory[]; error?: string } {
  const cleaned = stripCodeFences(raw).replace(/^\uFEFF/, "");
  const firstLine = cleaned.split(/\r?\n/)[0] ?? "";
  const delimiter = detectDelimiter(firstLine);
  const rows = parseCsvRows(cleaned, delimiter);
  if (rows.length < 2) {
    return { categories: [], error: "Plak geldige JSON of een CSV met kolomnamen en minstens één gerecht." };
  }

  const headers = (rows[0] ?? []).map(mapCsvHeader);
  if (!headers.includes("name") || !headers.includes("price")) {
    return {
      categories: [],
      error: 'CSV mist verplichte kolommen "naam" (of "name") en "prijs" (of "price").',
    };
  }

  const byCat = new Map<string, RawCategory>();
  for (let r = 1; r < rows.length; r++) {
    const cells = rows[r] ?? [];
    const record: Record<string, unknown> = {};
    headers.forEach((h, idx) => {
      if (h) record[h] = cells[idx]?.trim() ?? "";
    });
    if (!str(record["name"]) && !str(record["price"])) continue;

    const variant = str(record["variant"]);
    if (variant && !GENERIC_VARIANT.has(norm(variant))) {
      const baseName = str(record["name"]);
      if (baseName && !norm(baseName).includes(norm(variant))) {
        record["name"] = `${baseName} (${variant})`;
      }
    }

    const mainCat = str(record["category"]);
    const subCat = str(record["subcategory"]);
    const useSub = subCat && !GENERIC_SUBCAT.has(norm(subCat)) && norm(subCat) !== norm(mainCat);
    const catName = mainCat && useSub ? `${mainCat} – ${subCat}` : mainCat || (useSub ? subCat : "Algemeen");
    const key = norm(catName);
    const availRaw = norm(str(record["available"]));
    if (availRaw === "false" || availRaw === "nee" || availRaw === "0") {
      record["available"] = false;
    } else {
      record["available"] = true;
    }
    const existing = byCat.get(key);
    if (existing) {
      existing.items.push(record);
    } else {
      byCat.set(key, {
        name: catName,
        name_fr: optStr(record["category_fr"]),
        name_en: optStr(record["category_en"]),
        station: parseStation(record["station"], catName),
        active: true,
        items: [record],
      });
    }
  }

  return { categories: [...byCat.values()] };
}

export function parseMenuImport(
  raw: string,
  existingCategories: Pick<MenuCategory, "id" | "name">[] = [],
  existingItems: Pick<MenuItem, "category_id" | "name" | "archived_at">[] = [],
): MenuImportPlan {
  if (!raw.trim()) {
    return { format: "json", categories: [], errors: ["Plak eerst JSON of CSV om te importeren."], warnings: [] };
  }

  const existingCatMap = new Map<string, string>();
  for (const c of existingCategories) existingCatMap.set(norm(c.name), c.id);

  const existingItemKeys = new Set<string>();
  for (const i of existingItems) {
    if (!i.archived_at) existingItemKeys.add(`${i.category_id}:${norm(i.name)}`);
  }

  const jsonParsed = tryExtractJson(raw);
  const format: "json" | "csv" = jsonParsed !== null ? "json" : "csv";
  const normalized = jsonParsed !== null ? normalizeJsonInput(jsonParsed) : normalizeCsvInput(raw);

  if (normalized.error) {
    return { format, categories: [], errors: [normalized.error], warnings: [] };
  }
  if (normalized.categories.length === 0) {
    return { format, categories: [], errors: ["Geen categorieën of gerechten gevonden."], warnings: [] };
  }

  const warnings: string[] = [];
  const categories: ImportCategoryDraft[] = [];

  normalized.categories.forEach((rawCat, cIdx) => {
    const catErrors: string[] = [];
    const name = rawCat.name.slice(0, 60).trim();
    if (!name) catErrors.push("Categorienaam ontbreekt.");
    if (rawCat.name.length > 60) {
      warnings.push(`Categorie "${name}" werd ingekort tot 60 tekens.`);
    }

    const existingCategoryId = name ? (existingCatMap.get(norm(name)) ?? null) : null;
    const seenInImport = new Set<string>();
    const items: ImportItemDraft[] = [];

    rawCat.items.forEach((rawItem, iIdx) => {
      const itemErrors: string[] = [];
      const itemWarnings: string[] = [];

      const rawName = str(rawItem["name"] ?? rawItem["naam"]);
      const itemName = rawName.slice(0, 80).trim();
      if (!itemName) itemErrors.push("Naam ontbreekt.");
      if (rawName.length > 80) itemWarnings.push("Naam ingekort tot 80 tekens.");

      const price = parseFlexiblePrice(rawItem["price"] ?? rawItem["prijs"]);
      if (price === null) itemErrors.push("Ongeldige prijs (0,00 – 999,99).");

      const descRaw = str(rawItem["description"] ?? rawItem["beschrijving"]);
      const desc = descRaw ? descRaw.slice(0, 500) : null;
      if (descRaw.length > 500) itemWarnings.push("Beschrijving ingekort tot 500 tekens.");

      const { codes: allergens, unknown } = parseAllergens(rawItem["allergens"] ?? rawItem["allergenen"]);
      if (unknown.length > 0) {
        itemWarnings.push(`Onbekende allergenen overgeslagen: ${unknown.join(", ")}`);
      }

      const options = parseOptions(rawItem["options"] ?? rawItem["opties"], itemErrors);
      if (price !== null && options.length > 0 && cheapestCombination(price, options) < 0) {
        itemErrors.push("Prijs + meerprijzen mag niet onder €0 gaan.");
      }

      const itemNorm = norm(itemName);
      const existsInDb =
        existingCategoryId !== null && itemNorm !== "" && existingItemKeys.has(`${existingCategoryId}:${itemNorm}`);
      const duplicateInBatch = itemNorm !== "" && seenInImport.has(itemNorm);
      if (itemNorm) seenInImport.add(itemNorm);
      const duplicate = existsInDb || duplicateInBatch;
      if (existsInDb) itemWarnings.push("Bestaat al in deze categorie (uitgevinkt).");
      else if (duplicateInBatch) itemWarnings.push("Komt dubbel voor in de import (uitgevinkt).");

      items.push({
        key: `cat-${cIdx}-item-${iIdx}`,
        draft: {
          name: itemName,
          name_fr: optStr(rawItem["name_fr"] ?? rawItem["naam_fr"])?.slice(0, 80) ?? null,
          name_en: optStr(rawItem["name_en"] ?? rawItem["naam_en"])?.slice(0, 80) ?? null,
          description: desc,
          description_fr: optStr(rawItem["description_fr"] ?? rawItem["beschrijving_fr"])?.slice(0, 500) ?? null,
          description_en: optStr(rawItem["description_en"] ?? rawItem["beschrijving_en"])?.slice(0, 500) ?? null,
          price: price ?? 0,
          image_url: null,
          allergens,
          available: rawItem["available"] !== false,
        },
        options,
        selected: itemErrors.length === 0 && !duplicate,
        duplicate,
        errors: itemErrors,
        warnings: itemWarnings,
      });
    });

    categories.push({
      key: `cat-${cIdx}`,
      draft: {
        name,
        name_fr: rawCat.name_fr?.slice(0, 60) ?? null,
        name_en: rawCat.name_en?.slice(0, 60) ?? null,
        station: rawCat.station,
        active: rawCat.active,
      },
      existingCategoryId,
      items,
      errors: catErrors,
    });
  });

  return { format, categories, errors: [], warnings };
}

export function countSelectedImport(plan: MenuImportPlan) {
  let categories = 0;
  let newCategories = 0;
  let items = 0;
  let errorItems = 0;
  let warningItems = 0;

  for (const cat of plan.categories) {
    const selectedItems = cat.items.filter((i) => i.selected && i.errors.length === 0);
    if (selectedItems.length > 0 && cat.errors.length === 0) {
      categories++;
      if (!cat.existingCategoryId) newCategories++;
      items += selectedItems.length;
    }
    for (const i of cat.items) {
      if (i.errors.length > 0) errorItems++;
      else if (i.warnings.length > 0) warningItems++;
    }
  }
  return { categories, newCategories, items, errorItems, warningItems };
}
