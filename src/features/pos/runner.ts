import type { PosConfig, PosConnector, PosOrder, PosResult } from "./connector";
import { findConnector } from "./connectors";
import { errorText, stepAfterFailure, withTimeout } from "./retry";

export type PosConnection = { id: string; provider: string; config: PosConfig; status: string };

export type SyncLogEntry = {
  restaurant_id: string;
  connection_id: string;
  order_id: string | null;
  action: "push_order" | "sync_menu" | "sync_stock";
  payload: unknown;
  response: unknown;
  success: boolean;
  attempt: number;
  error: string | null;
};

/** Database access of the runner; the real one is store.server.ts, tests use a fake. */
export interface PosStore {
  claim(
    restaurantId: string,
    limit: number,
  ): Promise<{ connection: PosConnection | null; orders: PosOrder[] }>;
  log(entry: SyncLogEntry): Promise<void>;
  markSent(orderId: string): Promise<void>;
  markRetry(orderId: string, nextAttemptAt: Date, error: string): Promise<void>;
  markFailed(orderId: string, error: string): Promise<void>;
}

export type QueueSummary = { sent: number; retrying: number; failed: number };

type Options = {
  now?: () => Date;
  limit?: number;
  timeoutMs?: number;
  getConnector?: (id: string) => PosConnector | null;
};

async function push(
  connector: PosConnector,
  order: PosOrder,
  config: PosConfig,
  timeoutMs: number,
): Promise<PosResult> {
  try {
    return await withTimeout(connector.pushOrder(order, config), timeoutMs);
  } catch (e) {
    return { ok: false, error: errorText(e) };
  }
}

/** Sends the due orders of one restaurant to its POS. Every attempt is logged. */
export async function processQueue(
  store: PosStore,
  restaurantId: string,
  opts: Options = {},
): Promise<QueueSummary> {
  const now = opts.now ?? (() => new Date());
  const summary: QueueSummary = { sent: 0, retrying: 0, failed: 0 };
  const { connection, orders } = await store.claim(restaurantId, opts.limit ?? 10);
  if (!connection || !orders.length) return summary;

  const connector = (opts.getConnector ?? findConnector)(connection.provider);
  for (const order of orders) {
    const attempt = Math.max(1, order.attempt);
    const result: PosResult = connector
      ? await push(connector, { ...order, attempt }, connection.config, opts.timeoutMs ?? 10_000)
      : { ok: false, error: `Onbekende kassa "${connection.provider}"` };
    const error = result.ok ? null : errorText(result.error);

    await store.log({
      restaurant_id: restaurantId,
      connection_id: connection.id,
      order_id: order.id,
      action: "push_order",
      payload: order,
      response: result.response ?? null,
      success: result.ok,
      attempt,
      error,
    });

    if (result.ok) {
      await store.markSent(order.id);
      summary.sent++;
      continue;
    }
    // an unknown connector will not fix itself: stop retrying immediately
    const step = connector ? stepAfterFailure(attempt, now()) : ({ status: "failed" } as const);
    if (step.status === "failed") {
      await store.markFailed(order.id, error!);
      summary.failed++;
    } else {
      await store.markRetry(order.id, step.nextAttemptAt, error!);
      summary.retrying++;
    }
  }
  return summary;
}
