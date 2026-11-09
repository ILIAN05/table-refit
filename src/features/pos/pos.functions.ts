import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/integrations/supabase/types";
import type { PosResult } from "./connector";

/**
 * Server functions for the POS link. They run on the server; the browser only calls them.
 * Server-only modules are imported inside the handlers so they never reach the browser bundle.
 */

type Role = Database["public"]["Enums"]["member_role"];

/** Checks the role with the caller's own token (so the database decides, not the browser). */
async function requireRole(
  supabase: SupabaseClient<Database>,
  restaurantId: string,
  roles: Role[],
) {
  const { data, error } = await supabase.rpc("has_role", {
    _restaurant_id: restaurantId,
    _roles: roles,
  });
  if (error || !data) throw new Error("FORBIDDEN");
}

const uuid = z.string().uuid();

export const listPosProviders = createServerFn({ method: "GET" }).handler(async () => {
  const { providerInfo } = await import("./connectors");
  return providerInfo();
});

/** Sends due orders to the POS. Called by the staff and kitchen screens every few seconds. */
export const processPosQueue = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ restaurantId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await requireRole(context.supabase, data.restaurantId, [
      "owner",
      "manager",
      "waiter",
      "kitchen",
    ]);
    const [{ processQueue }, { posStore }] = await Promise.all([
      import("./runner"),
      import("./store.server"),
    ]);
    return processQueue(posStore, data.restaurantId);
  });

/** "Opnieuw proberen" in the staff view. */
export const retryPosOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) => z.object({ orderId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase
      .from("orders")
      .select("restaurant_id, pos_push_status")
      .eq("id", data.orderId)
      .maybeSingle();
    if (!order) throw new Error("NOT_FOUND");
    await requireRole(context.supabase, order.restaurant_id, ["owner", "manager", "waiter"]);
    if (order.pos_push_status !== "failed" && order.pos_push_status !== "pending")
      throw new Error("NOT_RETRYABLE");
    const [{ processQueue }, store] = await Promise.all([
      import("./runner"),
      import("./store.server"),
    ]);
    await store.requeueOrder(data.orderId);
    return processQueue(store.posStore, order.restaurant_id);
  });

/** Dashboard "Kassa": choose the connector and its settings (validated by the connector itself). */
export const savePosConnection = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        restaurantId: uuid,
        provider: z.string().max(30),
        active: z.boolean(),
        config: z.unknown(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { findConnector } = await import("./connectors");
    const connector = findConnector(data.provider);
    if (!connector) throw new Error("INVALID_PROVIDER");
    const config = connector.parseConfig(data.config);
    const { error } = await context.supabase.rpc("set_pos_connection", {
      p_restaurant_id: data.restaurantId,
      p_provider: connector.id,
      p_config: config as Json,
      p_active: data.active,
    });
    if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
    return { ok: true };
  });

/** Dashboard buttons "Menu / Voorraad naar kassa sturen". */
export const syncPos = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z.object({ restaurantId: uuid, what: z.enum(["menu", "stock"]) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await requireRole(context.supabase, data.restaurantId, ["owner", "manager"]);
    const [{ findConnector }, store, { loadMenu, loadStock }] = await Promise.all([
      import("./connectors"),
      import("./store.server"),
      import("./sync-data"),
    ]);
    const connection = await store.activeConnection(data.restaurantId);
    if (!connection) throw new Error("NO_CONNECTION");
    const connector = findConnector(connection.provider);
    if (!connector) throw new Error("INVALID_PROVIDER");
    const { errorText } = await import("./retry");
    let payload: unknown = null;
    let result: PosResult;
    try {
      if (data.what === "menu") {
        const items = await loadMenu(context.supabase, data.restaurantId);
        payload = items;
        result = await connector.syncMenu(items, connection.config);
      } else {
        const items = await loadStock(context.supabase, data.restaurantId);
        payload = items;
        result = await connector.syncStock(items, connection.config);
      }
    } catch (e) {
      result = { ok: false, error: errorText(e) };
    }
    await store.logSync({
      restaurant_id: data.restaurantId,
      connection_id: connection.id,
      order_id: null,
      action: data.what === "menu" ? "sync_menu" : "sync_stock",
      payload,
      response: result.response ?? null,
      success: result.ok,
      attempt: 1,
      error: result.ok ? null : errorText(result.error),
    });
    return result.ok ? { ok: true as const } : { ok: false as const, error: result.error };
  });
