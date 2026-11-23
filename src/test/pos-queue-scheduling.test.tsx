import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QUEUE_INTERVAL_MS, usePosQueueRunner } from "@/features/pos/hooks";

const state = vi.hoisted(() => ({
  pending: false,
  change: () => {},
  read: vi.fn(),
  run: vi.fn(),
  unsubscribe: vi.fn(),
}));
vi.mock("@/features/pos/api", () => ({
  fetchHasPendingOrders: () => { state.read(); return Promise.resolve(state.pending); },
  runQueue: (...args: unknown[]) => state.run(...args),
  subscribeToPosQueue: (_id: string, change: () => void) => {
    state.change = change;
    return state.unsubscribe;
  },
}));

function mount(client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } }), restaurantId = "restaurant") {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const hook = renderHook(() => usePosQueueRunner(restaurantId), { wrapper });
  return { ...hook, client };
}
beforeEach(() => {
  state.pending = false;
  vi.clearAllMocks();
  state.run.mockResolvedValue({ sent: 0, retrying: 0, failed: 0 });
});
afterEach(() => vi.useRealTimers());

describe("POS queue scheduling", () => {
  it("shares the in-flight guard across mounted runners without blocking another restaurant", async () => {
    state.pending = true;
    const finish: Array<() => void> = [];
    state.run.mockImplementation(() => new Promise((resolve) => {
      finish.push(() => resolve({ sent: 0, retrying: 0, failed: 0 }));
    }));
    const first = mount();
    await waitFor(() => expect(state.run).toHaveBeenCalledOnce());
    const duplicate = mount(first.client);
    await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });
    expect(state.run).toHaveBeenCalledOnce();
    const other = mount(first.client, "other-restaurant");
    await waitFor(() => expect(state.run).toHaveBeenCalledTimes(2));
    expect(state.run).toHaveBeenNthCalledWith(2, "other-restaurant");
    first.unmount(); duplicate.unmount(); other.unmount();
    await act(async () => { finish.forEach((resolve) => resolve()); });
  });
  it("does not invoke the processor on an empty/manual queue, including fallback ticks", async () => {
    const hook = mount();
    await waitFor(() => expect(state.read).toHaveBeenCalled());
    vi.useFakeTimers();
    await act(async () => { await vi.advanceTimersByTimeAsync(QUEUE_INTERVAL_MS * 3); });
    expect(state.run).not.toHaveBeenCalled();
    hook.unmount();
    expect(state.unsubscribe).toHaveBeenCalledOnce();
  });
  it("wakes on realtime pending work and stops processing once drained", async () => {
    const hook = mount();
    await waitFor(() => expect(state.read).toHaveBeenCalled());
    state.run.mockImplementation(async () => {
      state.pending = false;
      return { sent: 1, retrying: 0, failed: 0 };
    });
    state.pending = true;
    act(() => state.change());
    await waitFor(() => expect(state.run).toHaveBeenCalledOnce());
    await waitFor(() => expect(hook.client.getQueryData(["pos", "restaurant", "pending"])).toBe(false));
    vi.useFakeTimers();
    await act(async () => { await vi.advanceTimersByTimeAsync(QUEUE_INTERVAL_MS * 3); });
    expect(state.run).toHaveBeenCalledOnce();
    hook.unmount();
  });
  it("does not overlap slow processor calls and preserves the 15-second retry interval", async () => {
    state.pending = true;
    let resolve: ((value: { sent: number; retrying: number; failed: number }) => void) | undefined;
    state.run.mockImplementation(() => new Promise((done) => { resolve = done; }));
    vi.useFakeTimers();
    const hook = mount();
    await act(async () => { await vi.advanceTimersByTimeAsync(100); });
    expect(state.run).toHaveBeenCalledOnce();
    await act(async () => { await vi.advanceTimersByTimeAsync(QUEUE_INTERVAL_MS * 3); });
    expect(state.run).toHaveBeenCalledOnce();
    await act(async () => { resolve?.({ sent: 0, retrying: 1, failed: 0 }); });
    await act(async () => { await vi.advanceTimersByTimeAsync(QUEUE_INTERVAL_MS); });
    expect(state.run).toHaveBeenCalledTimes(2);
    hook.unmount();
  });
});