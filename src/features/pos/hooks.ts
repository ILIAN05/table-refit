import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchPosConnection,
  fetchHasPendingOrders,
  fetchProviders,
  fetchSyncLog,
  retryOrder,
  runQueue,
  saveConnection,
  syncNow,
  subscribeToPosQueue,
} from "./api";
import { posErrorText } from "./texts";

/** How often an open staff or kitchen screen pushes due orders to the POS. */
export const QUEUE_INTERVAL_MS = 15_000;

// Multiple mounted screens sharing a query cache must not issue concurrent claims.
// Separate restaurants can process independently; database leases still cover other devices.
const processingByClient = new WeakMap<QueryClient, Set<string>>();

const keys = {
  all: (r: string) => ["pos", r] as const,
  connection: (r: string) => ["pos", r, "connection"] as const,
  log: (r: string) => ["pos", r, "log"] as const,
};

export function usePosProviders() {
  return useQuery({ queryKey: ["pos", "providers"], queryFn: fetchProviders, staleTime: Infinity });
}

export function usePosConnection(restaurantId: string) {
  return useQuery({
    queryKey: keys.connection(restaurantId),
    queryFn: () => fetchPosConnection(restaurantId),
  });
}

export function useSyncLog(restaurantId: string) {
  return useQuery({
    queryKey: keys.log(restaurantId),
    queryFn: () => fetchSyncLog(restaurantId),
    refetchInterval: QUEUE_INTERVAL_MS,
  });
}

/**
 * Only runs the processor while pending work exists. A small RLS read retains the 15 s
 * fallback; realtime wakes it sooner. The server remains responsible for roles and leases.
 */
export function usePosQueueRunner(restaurantId: string | undefined, onProcessed?: () => void) {
  const qc = useQueryClient();
  const processed = useRef(onProcessed);
  processed.current = onProcessed;
  const pendingKey = ["pos", restaurantId, "pending"] as const;
  const pending = useQuery({
    queryKey: pendingKey,
    queryFn: () => restaurantId ? fetchHasPendingOrders(restaurantId) : Promise.resolve(false),
    enabled: Boolean(restaurantId),
    refetchInterval: QUEUE_INTERVAL_MS,
  });
  useEffect(() => {
    if (!restaurantId) return;
    return subscribeToPosQueue(restaurantId, () => {
      void qc.invalidateQueries({ queryKey: ["pos", restaurantId, "pending"] });
    });
  }, [restaurantId, qc]);
  useEffect(() => {
    if (!restaurantId || !pending.data) return;
    const processing = processingByClient.get(qc) ?? new Set<string>();
    processingByClient.set(qc, processing);
    let stopped = false;
    const tick = async () => {
      if (stopped || processing.has(restaurantId) || document.visibilityState !== "visible" || !navigator.onLine) return;
      processing.add(restaurantId);
      try {
        const r = await runQueue(restaurantId);
        if (!stopped && r.sent + r.retrying + r.failed > 0) processed.current?.();
      } catch (e) {
        console.warn("[pos] queue run failed", e);
      } finally {
        processing.delete(restaurantId);
        if (!stopped) void qc.invalidateQueries({ queryKey: ["pos", restaurantId, "pending"] });
      }
    };
    void tick();
    const id = window.setInterval(() => void tick(), QUEUE_INTERVAL_MS);
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
  }, [restaurantId, pending.data, qc]);
}

/** "Opnieuw proberen" for one order. `invalidate` refreshes the screen that shows the order. */
export function useRetryPosOrder(invalidate: () => Promise<unknown> | void) {
  return useMutation({
    mutationFn: retryOrder,
    onSuccess: async (r) => {
      if (r.sent) toast.success("Bestelling staat in de kassa");
      else toast.error("Kassa nog niet bereikbaar. We blijven het automatisch proberen.");
      await invalidate();
    },
    onError: (e) => toast.error(posErrorText(e)),
  });
}

export function usePosSettingsActions(restaurantId: string) {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: keys.all(restaurantId) });
  return {
    save: useMutation({
      mutationFn: (v: { provider: string; active: boolean; config: unknown }) =>
        saveConnection({ restaurantId, ...v }),
      onSuccess: async () => {
        toast.success("Kassakoppeling opgeslagen");
        await refresh();
      },
      onError: (e) => toast.error(posErrorText(e)),
    }),
    sync: useMutation({
      mutationFn: (what: "menu" | "stock") => syncNow(restaurantId, what),
      onSuccess: () => toast.success("Verstuurd naar de kassa"),
      onError: (e) => toast.error(posErrorText(e)),
      onSettled: refresh,
    }),
    runNow: useMutation({
      mutationFn: () => runQueue(restaurantId),
      onSuccess: (r) =>
        toast.success(
          `Verwerkt: ${r.sent} verstuurd, ${r.retrying} later opnieuw, ${r.failed} mislukt`,
        ),
      onError: (e) => toast.error(posErrorText(e)),
      onSettled: refresh,
    }),
  };
}
