import { supabase } from "@/integrations/supabase/client";
import type { CartLine, Menu, PaymentPreference, ServiceType, TableContext, Visit } from "./types";

/** Error carrying the server code (e.g. OUT_OF_STOCK) and optional detail (item name). */
export class GuestError extends Error {
  constructor(public code: string, public detail: string | null) {
    super(code);
  }
}

type RpcError = { message: string; details?: string | null } | null;

function unwrap<T>(data: unknown, error: RpcError): T {
  if (error) {
    const known = /^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN";
    throw new GuestError(known, error.details ?? null);
  }
  return data as T;
}

export async function fetchTableContext(token: string): Promise<TableContext> {
  const { data, error } = await supabase.rpc("get_table_context", { p_token: token });
  return unwrap<TableContext>(data, error);
}

export async function fetchMenu(token: string): Promise<Menu> {
  const { data, error } = await supabase.rpc("get_menu", { p_token: token });
  return unwrap<Menu>(data, error);
}

export async function fetchVisit(token: string): Promise<Visit> {
  const { data, error } = await supabase.rpc("get_my_visit", { p_token: token });
  return unwrap<Visit>(data, error);
}

export type PlaceOrderResult = { order_id: string; round_number: number; duplicate: boolean };

export async function placeOrder(token: string, lines: CartLine[], clientRequestId: string): Promise<PlaceOrderResult> {
  const items = lines.map((l) => ({
    menu_item_id: l.menuItemId,
    quantity: l.quantity,
    note: l.note || null,
    option_ids: l.optionIds,
  }));
  const { data, error } = await supabase.rpc("place_order", {
    p_token: token,
    p_items: items,
    p_client_request_id: clientRequestId,
  });
  return unwrap<PlaceOrderResult>(data, error);
}

export async function createServiceRequest(token: string, type: ServiceType, payment: PaymentPreference | null): Promise<void> {
  const { error } = await supabase.rpc("create_service_request", {
    p_token: token,
    p_type: type,
    ...(payment ? { p_payment_preference: payment } : {}),
  });
  unwrap(null, error);
}
