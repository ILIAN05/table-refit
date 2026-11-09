export type Station = "kitchen" | "bar";

export type MenuCategory = {
  id: string;
  name: string;
  name_fr: string | null;
  name_en: string | null;
  station: Station;
  active: boolean;
  sort_order: number;
};

export type MenuOption = {
  id?: string | undefined;
  group_name: string;
  group_name_fr: string | null;
  group_name_en: string | null;
  name: string;
  name_fr: string | null;
  name_en: string | null;
  price_delta: number;
};

export type MenuItem = {
  id: string;
  category_id: string;
  name: string;
  name_fr: string | null;
  name_en: string | null;
  description: string | null;
  description_fr: string | null;
  description_en: string | null;
  price: number;
  image_url: string | null;
  allergens: string[];
  available: boolean;
  sold_out: boolean;
  sort_order: number;
  archived_at: string | null;
  options: MenuOption[];
};

export type ItemDraft = Omit<MenuItem, "id" | "sold_out" | "sort_order" | "archived_at" | "options">;
export type CategoryDraft = Omit<MenuCategory, "id" | "sort_order">;
