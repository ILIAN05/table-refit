export type DashboardRole = "owner" | "manager";
export type DashboardRestaurant = { id: string; name: string; role: DashboardRole };

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Slot = [string, string];
export type OpeningHours = Partial<Record<Weekday, Slot[]>>;

export type RestaurantSettings = {
  name: string;
  logo_url: string | null;
  opening_hours: OpeningHours;
  ordering_enabled: boolean;
  kitchen_warn_minutes: number;
  kitchen_alert_minutes: number;
  max_qty_per_line: number;
  max_lines_per_order: number;
  require_first_order_confirmation: boolean;
  brand_color: string | null;
};

export type AccountStatus = "trial" | "active" | "suspended";

export type RestaurantRecord = RestaurantSettings & { id: string; is_demo: boolean; account_status: AccountStatus };

export type DashboardTable = {
  id: string;
  number: number;
  area: string | null;
  active: boolean;
  qr_token: string;
  has_open_visit: boolean;
};
