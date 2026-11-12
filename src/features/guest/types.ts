export type Lang = "nl" | "fr" | "en";

export type Translatable = { name: string; name_fr: string | null; name_en: string | null };

export type TableContext = {
  restaurant: { name: string; logo_url: string | null; brand_color: string | null; is_demo: boolean; max_qty_per_line: number; max_lines_per_order: number };
  table: { number: number; area: string | null };
  ordering_enabled: boolean;
  is_open_now: boolean;
  accepting_orders: boolean;
  reason: "ok" | "paused" | "closed";
};

export type MenuOption = Translatable & {
  id: string;
  group_name: string;
  group_name_fr: string | null;
  group_name_en: string | null;
  price_delta: number;
};

export type MenuItem = Translatable & {
  id: string;
  description: string | null;
  description_fr: string | null;
  description_en: string | null;
  price: number;
  image_url: string | null;
  allergens: string[];
  orderable: boolean;
  options: MenuOption[];
};

export type MenuCategory = Translatable & { id: string; station: string; items: MenuItem[] };

export type Menu = { categories: MenuCategory[] };

export type OrderStatus = "new" | "in_preparation" | "ready" | "served" | "cancelled";

export type VisitItem = {
  name: string;
  menu_item_id: string;
  quantity: number;
  note: string | null;
  options: { id: string; name: string; name_fr: string | null; name_en: string | null }[];
  unit_price: number;
};

export type VisitRound = {
  order_id: string;
  round_number: number;
  status: OrderStatus;
  needs_confirmation: boolean;
  cancel_reason: string | null;
  created_at: string;
  items: VisitItem[];
};

export type Visit = {
  session: { opened_at: string; confirmed: boolean } | null;
  rounds: VisitRound[];
  total: number;
};

export type CartLine = {
  key: string;
  menuItemId: string;
  quantity: number;
  note: string;
  optionIds: string[];
};

export type ServiceType = "call_waiter" | "request_bill";
export type PaymentPreference = "cash" | "card";
