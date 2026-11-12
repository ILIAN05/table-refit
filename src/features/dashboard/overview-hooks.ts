import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchTodayOrders, setOrdering } from "./overview-api";

export function useTodayOrders(restaurantId: string) {
  return useQuery({
    queryKey: ["dashboard", restaurantId, "today-orders"],
    queryFn: () => fetchTodayOrders(restaurantId),
    refetchInterval: 30_000,
  });
}

export function useSetOrdering(restaurantId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => setOrdering(restaurantId, enabled),
    onSuccess: (_d, enabled) => {
      toast.success(enabled ? "Gasten kunnen weer bestellen" : "Bestellen is gepauzeerd");
      void qc.invalidateQueries({ queryKey: ["dashboard", restaurantId] });
    },
    onError: () => toast.error("Wijzigen lukte niet. Probeer opnieuw."),
  });
}
