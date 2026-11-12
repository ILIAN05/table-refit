import type { RestaurantChoice } from "@/lib/restaurant-choice";
import type { Database } from "@/integrations/supabase/types";
import type { PosPushStatus } from "@/features/pos/status";

export type MemberRole = Database["public"]["Enums"]["member_role"];
export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type RequestType = "call_waiter" | "request_bill";

export type StaffAccess = { restaurantId: string; role: MemberRole; choices: RestaurantChoice[] };

export type FloorSession = { id: string; opened_at: string; confirmed: boolean };
export type FloorRequest = { id: string; type: RequestType; payment_preference: "cash" | "card" | null; created_at: string };
export type FloorOrder = {
  id: string;
  status: OrderStatus;
  needs_confirmation: boolean;
  created_at: string;
  ready_at: string | null;
  pos_booked_at: string | null;
  /** Automatic POS link (phase 7); null/absent with the manual POS. */
  pos_push_status?: PosPushStatus | null;
  pos_last_error?: string | null;
};
export type FloorTable = {
  table_id: string;
  number: number;
  area: string | null;
  session: FloorSession | null;
  requests: FloorRequest[];
  orders: FloorOrder[];
};

export type DetailItem = { name: string; quantity: number; note: string | null; options: { name: string }[]; unit_price: number };
export type DetailRound = Omit<FloorOrder, "id"> & {
  order_id: string;
  round_number: number;
  cancel_reason: string | null;
  by_staff: boolean;
  items: DetailItem[] | null;
};
export type TableDetail = {
  table_id: string;
  number: number;
  area: string | null;
  qr_token: string;
  session: FloorSession | null;
  requests: FloorRequest[];
  rounds: DetailRound[];
};

export type StaffOrderLine = { key: string; menuItemId: string; name: string; quantity: number; note: string; optionIds: string[] };
