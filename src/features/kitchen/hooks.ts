import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useConnectionStatus } from "@/lib/useConnectionStatus";
import {
  fetchActiveTickets, fetchMenuItems, fetchRestaurant, setItemAvailability, setOrderStatus,
  setOrderingEnabled, subscribeToKitchen, type OrderStatus,
} from "./api";
import { kitchenErrorText } from "./texts";

const keys = {
  tickets: (r: string) => ["kitchen", r, "tickets"] as const,
  menu: (r: string) => ["kitchen", r, "menu"] as const,
  restaurant: (r: string) => ["kitchen", r, "restaurant"] as const,
};

export function useKitchenData(restaurantId: string) {
  const qc = useQueryClient();
  // safety net poll every 30 s in case a realtime event is missed
  const tickets = useQuery({ queryKey: keys.tickets(restaurantId), queryFn: () => fetchActiveTickets(restaurantId), refetchInterval: 30_000 });
  const menu = useQuery({ queryKey: keys.menu(restaurantId), queryFn: () => fetchMenuItems(restaurantId) });
  const restaurant = useQuery({ queryKey: keys.restaurant(restaurantId), queryFn: () => fetchRestaurant(restaurantId) });

  const conn = useConnectionStatus();
  useEffect(() => {
    conn.reportSubscribed(false);
    return subscribeToKitchen(restaurantId, (what) => {
      if (what === "orders" || what === "all") qc.invalidateQueries({ queryKey: keys.tickets(restaurantId) });
      if (what === "menu" || what === "all") qc.invalidateQueries({ queryKey: keys.menu(restaurantId) });
      if (what === "restaurant" || what === "all") qc.invalidateQueries({ queryKey: keys.restaurant(restaurantId) });
    }, conn.reportSubscribed);
  }, [restaurantId, qc, conn.reportSubscribed]);

  return { tickets, menu, restaurant, connected: conn.connected };
}

function useKitchenMutation<V>(restaurantId: string, fn: (v: V) => Promise<void>, key: "tickets" | "menu" | "restaurant") {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys[key](restaurantId) }),
    onError: (e: Error) => toast.error(kitchenErrorText(e.message)),
  });
}

export function useSetStatus(restaurantId: string) {
  return useKitchenMutation(restaurantId, (v: { orderId: string; status: OrderStatus; reason?: string }) => setOrderStatus(v.orderId, v.status, v.reason), "tickets");
}

export function useToggleOrdering(restaurantId: string) {
  return useKitchenMutation(restaurantId, (enabled: boolean) => setOrderingEnabled(restaurantId, enabled), "restaurant");
}

export function useToggleAvailability(restaurantId: string) {
  return useKitchenMutation(restaurantId, (v: { id: string; available: boolean }) => setItemAvailability(v.id, v.available), "menu");
}

/** Current time, refreshed every `ms`. */
export function useNow(ms = 15_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), ms);
    return () => window.clearInterval(id);
  }, [ms]);
  return now;
}
