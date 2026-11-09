import type { PosConfig, PosConnector, PosResult } from "../connector";
import { parseMockConfig } from "./mock-config";

export { parseMockConfig };

type Deps = { random: () => number; sleep: (ms: number) => Promise<void> };
const realDeps: Deps = {
  random: Math.random,
  sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
};

/** Test connector: logs the payload and simulates success or failure. Never contacts a real POS. */
export function createMockConnector(deps: Deps = realDeps): PosConnector {
  const simulate = async (
    config: PosConfig,
    payload: Record<string, unknown>,
  ): Promise<PosResult> => {
    const c = parseMockConfig(config);
    if (c.latency_ms) await deps.sleep(c.latency_ms);
    const fail = c.mode === "fail" || (c.mode === "random" && deps.random() < c.failure_rate);
    if (fail)
      return {
        ok: false,
        error: "Mock-kassa: gesimuleerde fout (kassa niet bereikbaar)",
        response: { simulated: true },
      };
    return { ok: true, response: { simulated: true, received: payload } };
  };

  return {
    id: "mock",
    label: "Testkassa (mock)",
    description:
      "Voor demo en testen: bewaart wat er verstuurd zou worden en simuleert lukken of mislukken.",
    automatic: true,
    parseConfig: parseMockConfig,
    pushOrder: (order, config) =>
      simulate(config, {
        order_id: order.id,
        table: order.table_number,
        round: order.round_number,
        lines: order.items.length,
      }),
    syncMenu: (items, config) => simulate(config, { menu_items: items.length }),
    syncStock: (items, config) => simulate(config, { stock_items: items.length }),
    getTableStatus: (tableNumber, config) => simulate(config, { table: tableNumber, open: false }),
  };
}

export const mockConnector = createMockConnector();
