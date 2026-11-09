import { describe, expect, it } from "vitest";
import type { PosOrder } from "@/features/pos/connector";
import { findConnector, providerInfo } from "@/features/pos/connectors";
import { createMockConnector } from "@/features/pos/connectors/mock";
import { parseMockConfig } from "@/features/pos/connectors/mock-config";
import { MAX_ATTEMPTS, stepAfterFailure, withTimeout } from "@/features/pos/retry";
import {
  processQueue,
  type PosConnection,
  type PosStore,
  type SyncLogEntry,
} from "@/features/pos/runner";

const order = (id: string, attempt = 1): PosOrder => ({
  id,
  table_number: 4,
  round_number: 1,
  created_at: "2026-11-09T12:00:00Z",
  attempt,
  items: [
    {
      menu_item_id: "m1",
      name: "Steak-friet",
      quantity: 2,
      unit_price: 24.5,
      note: null,
      options: [],
    },
  ],
});

function fakeStore(connection: PosConnection | null, orders: PosOrder[]) {
  const state = {
    logs: [] as SyncLogEntry[],
    sent: [] as string[],
    retry: [] as { id: string; at: Date; error: string }[],
    failed: [] as { id: string; error: string }[],
  };
  const store: PosStore = {
    claim: async () => ({ connection, orders }),
    log: async (e) => {
      state.logs.push(e);
    },
    markSent: async (id) => {
      state.sent.push(id);
    },
    markRetry: async (id, at, error) => {
      state.retry.push({ id, at, error });
    },
    markFailed: async (id, error) => {
      state.failed.push({ id, error });
    },
  };
  return { store, state };
}

const noSleep = async () => undefined;
const mockConn = (mode: string): PosConnection => ({
  id: "c1",
  provider: "mock",
  config: { mode, failure_rate: 0.5, latency_ms: 0 },
  status: "active",
});
const NOW = new Date("2026-11-09T12:00:00Z");

describe("connectors", () => {
  it("registers manual and mock", () => {
    expect(providerInfo().map((p) => p.id)).toEqual(["manual", "mock"]);
    expect(findConnector("manual")?.automatic).toBe(false);
    expect(findConnector("lightspeed")).toBeNull();
  });
  it("validates mock settings", () => {
    expect(parseMockConfig({})).toEqual({ mode: "success", failure_rate: 0.3, latency_ms: 300 });
    expect(() => parseMockConfig({ mode: "maybe" })).toThrow("INVALID_CONFIG");
    expect(() => parseMockConfig({ failure_rate: 2 })).toThrow("INVALID_CONFIG");
    expect(() => parseMockConfig({ latency_ms: 5000 })).toThrow("INVALID_CONFIG");
  });
  it("mock simulates success, failure and random failure", async () => {
    const low = createMockConnector({ random: () => 0.1, sleep: noSleep });
    const high = createMockConnector({ random: () => 0.9, sleep: noSleep });
    expect((await low.pushOrder(order("a"), { mode: "success", latency_ms: 0 })).ok).toBe(true);
    expect((await low.pushOrder(order("a"), { mode: "fail", latency_ms: 0 })).ok).toBe(false);
    expect(
      (await low.pushOrder(order("a"), { mode: "random", failure_rate: 0.5, latency_ms: 0 })).ok,
    ).toBe(false);
    expect(
      (await high.pushOrder(order("a"), { mode: "random", failure_rate: 0.5, latency_ms: 0 })).ok,
    ).toBe(true);
  });
});

describe("retry schedule", () => {
  it("waits longer after every failure and gives up after the last attempt", () => {
    const waits = [1, 2, 3, 4].map((a) => {
      const s = stepAfterFailure(a, NOW);
      return s.status === "pending" ? (s.nextAttemptAt.getTime() - NOW.getTime()) / 1000 : null;
    });
    expect(waits).toEqual([30, 60, 120, 300]);
    expect(stepAfterFailure(MAX_ATTEMPTS, NOW)).toEqual({ status: "failed" });
  });
  it("times out a slow POS", async () => {
    await expect(withTimeout(new Promise(() => undefined), 10)).rejects.toThrow(
      "Kassa antwoordde niet",
    );
  });
});

describe("queue runner", () => {
  const getConnector = (id: string) =>
    id === "mock" ? createMockConnector({ random: () => 0, sleep: noSleep }) : null;

  it("does nothing without connection or orders", async () => {
    const { store, state } = fakeStore(null, [order("a")]);
    expect(await processQueue(store, "r1", { getConnector })).toEqual({
      sent: 0,
      retrying: 0,
      failed: 0,
    });
    expect(state.logs).toHaveLength(0);
  });
  it("marks successful pushes as sent and logs them", async () => {
    const { store, state } = fakeStore(mockConn("success"), [order("a"), order("b")]);
    expect(await processQueue(store, "r1", { getConnector })).toEqual({
      sent: 2,
      retrying: 0,
      failed: 0,
    });
    expect(state.sent).toEqual(["a", "b"]);
    expect(
      state.logs.every((l) => l.success && l.action === "push_order" && l.connection_id === "c1"),
    ).toBe(true);
  });
  it("schedules a retry after a failure", async () => {
    const { store, state } = fakeStore(mockConn("fail"), [order("a", 2)]);
    expect(await processQueue(store, "r1", { getConnector, now: () => NOW })).toEqual({
      sent: 0,
      retrying: 1,
      failed: 0,
    });
    expect(state.retry[0]!.at.getTime() - NOW.getTime()).toBe(60_000);
    expect(state.logs[0]).toMatchObject({ success: false, attempt: 2 });
    expect(state.logs[0]!.error).toContain("gesimuleerde fout");
  });
  it("marks the order failed after the last attempt", async () => {
    const { store, state } = fakeStore(mockConn("fail"), [order("a", MAX_ATTEMPTS)]);
    expect(await processQueue(store, "r1", { getConnector })).toEqual({
      sent: 0,
      retrying: 0,
      failed: 1,
    });
    expect(state.failed[0]!.id).toBe("a");
  });
  it("fails immediately for an unknown POS", async () => {
    const { store, state } = fakeStore({ ...mockConn("success"), provider: "lightspeed" }, [
      order("a"),
    ]);
    expect(await processQueue(store, "r1", { getConnector })).toEqual({
      sent: 0,
      retrying: 0,
      failed: 1,
    });
    expect(state.failed[0]!.error).toContain("Onbekende kassa");
  });
  it("treats a crashing connector as a failure, not as a crash", async () => {
    const crash = () => ({
      ...createMockConnector(),
      pushOrder: async () => {
        throw new Error("boom");
      },
    });
    const { store, state } = fakeStore(mockConn("success"), [order("a")]);
    expect(await processQueue(store, "r1", { getConnector: crash })).toEqual({
      sent: 0,
      retrying: 1,
      failed: 0,
    });
    expect(state.retry[0]!.error).toBe("boom");
  });
});

describe("POS state in the staff view", () => {
  it("derives the state from the push fields", async () => {
    const { posState, needsPosAttention } = await import("@/features/pos/status");
    expect(posState({ status: "new", pos_push_status: null })).toBe("none");
    expect(posState({ status: "new" })).toBe("none");
    expect(posState({ status: "new", pos_push_status: "pending" })).toBe("sending");
    expect(posState({ status: "new", pos_push_status: "pending", pos_last_error: "down" })).toBe(
      "retrying",
    );
    expect(posState({ status: "served", pos_push_status: "failed" })).toBe("failed");
    expect(posState({ status: "cancelled", pos_push_status: "failed" })).toBe("none");
    expect(posState({ status: "ready", pos_push_status: "sent" })).toBe("sent");
    expect(needsPosAttention("failed") && needsPosAttention("retrying")).toBe(true);
    expect(needsPosAttention("sending")).toBe(false);
  });
  it("counts POS problems per table", async () => {
    const { tableStatus } = await import("@/features/staff/floor-logic");
    const base = {
      needs_confirmation: false,
      created_at: "2026-11-09T12:00:00Z",
      ready_at: null,
      pos_booked_at: null,
    };
    const t = {
      table_id: "t",
      number: 1,
      area: null,
      requests: [],
      session: { id: "s", opened_at: "2026-11-09T12:00:00Z", confirmed: true },
      orders: [
        { ...base, id: "a", status: "new" as const, pos_push_status: "failed" as const },
        {
          ...base,
          id: "b",
          status: "new" as const,
          pos_push_status: "pending" as const,
          pos_last_error: "x",
        },
        { ...base, id: "c", status: "new" as const, pos_push_status: "pending" as const },
      ],
    };
    expect(tableStatus(t, Date.parse("2026-11-09T12:01:00Z")).posProblemCount).toBe(2);
  });
});

describe("POS error texts", () => {
  it("translates codes and auth errors, keeps readable connector messages", async () => {
    const { posErrorText } = await import("@/features/pos/texts");
    expect(posErrorText(new Error("FORBIDDEN"))).toBe("Je hebt hiervoor geen rechten.");
    expect(posErrorText(new Error("Unauthorized: Invalid token"))).toContain("niet meer aangemeld");
    expect(posErrorText(new Error("Mock-kassa: gesimuleerde fout"))).toBe(
      "Mock-kassa: gesimuleerde fout",
    );
    expect(posErrorText(new Error("SOMETHING_ELSE"))).toBe("Er ging iets mis. Probeer opnieuw.");
  });
});
