import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchPosConnection,
  fetchProviders,
  fetchSyncLog,
  retryOrder,
  runQueue,
  saveConnection,
  syncNow,
} from "./api";
import { posErrorText } from "./texts";

/** How often an open staff or kitchen screen pushes due orders to the POS. */
export const QUEUE_INTERVAL_MS = 15_000;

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
 * Keeps the POS queue moving while a staff or kitchen screen is open: runs right away and then
 * every 15 s. Failures are silent here; they show up as warnings on the orders themselves.
 */
export function usePosQueueRunner(restaurantId: string | undefined, onProcessed?: () => void) {
  useEffect(() => {
    if (!restaurantId) return;
    let stopped = false;
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const r = await runQueue(restaurantId);
        if (!stopped && r.sent + r.retrying + r.failed > 0) onProcessed?.();
      } catch (e) {
        console.warn("[pos] queue run failed", e);
      }
    };
    void tick();
    const id = window.setInterval(() => void tick(), QUEUE_INTERVAL_MS);
    return () => {
      stopped = true;
      window.clearInterval(id);
    };
    // onProcessed is a callback from the page; restarting the timer for it is not needed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId]);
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
