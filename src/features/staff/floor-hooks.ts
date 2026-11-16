import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenu } from "@/features/guest/api";
import { useConnectionStatus } from "@/lib/useConnectionStatus";
import { usePosQueueRunner, useRetryPosOrder } from "@/features/pos";
import {
  closeTable, confirmSession, fetchFloor, fetchTableDetail, handleRequest, markServed,
  rejectOrder, setPosBooked, staffPlaceOrder, subscribeToFloor,
} from "./staff-api";
import { fetchBookingQueue } from "./booking-api";
import { groupBookings } from "./booking-logic";
import { staffErrorText } from "./texts";
import type { StaffOrderLine } from "./types";

const keys = {
  all: (r: string) => ["staff", r] as const,
  floor: (r: string) => ["staff", r, "floor"] as const,
  detail: (r: string, t: string) => ["staff", r, "detail", t] as const,
  bookings: (r: string) => ["staff", r, "bookings"] as const,
};

export function useFloor(restaurantId: string) {
  const qc = useQueryClient();
  const floor = useQuery({ queryKey: keys.floor(restaurantId), queryFn: () => fetchFloor(restaurantId), refetchInterval: 30_000 });
  const conn = useConnectionStatus();
  useEffect(() => {
    conn.reportSubscribed(false);
    return subscribeToFloor(restaurantId, () => void qc.invalidateQueries({ queryKey: keys.all(restaurantId) }), conn.reportSubscribed);
  }, [restaurantId, qc, conn.reportSubscribed]);
  return { ...floor, connected: conn.connected };
}

export function useTableDetail(restaurantId: string, tableId: string | null) {
  return useQuery({
    queryKey: keys.detail(restaurantId, tableId ?? ""),
    queryFn: () => fetchTableDetail(tableId!),
    enabled: !!tableId,
  });
}

/** Everything still to be entered in the till, grouped per table. Refreshed by the same realtime subscription as the floor. */
export function useBookings(restaurantId: string) {
  return useQuery({
    queryKey: keys.bookings(restaurantId),
    queryFn: async () => groupBookings(await fetchBookingQueue(restaurantId)),
    refetchInterval: 30_000,
  });
}

export function useStaffMenu(token: string | undefined) {
  return useQuery({ queryKey: ["staff", "menu", token], queryFn: () => fetchMenu(token!), enabled: !!token });
}

function useStaffMutation<V>(restaurantId: string, fn: (v: V) => Promise<unknown>, success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (success) toast.success(success);
      return qc.invalidateQueries({ queryKey: keys.all(restaurantId) });
    },
    onError: (e) => toast.error(staffErrorText(e)),
  });
}

export function useStaffActions(restaurantId: string) {
  const qc = useQueryClient();
  return {
    retryPos: useRetryPosOrder(() => qc.invalidateQueries({ queryKey: keys.all(restaurantId) })),
    served: useStaffMutation(restaurantId, (orderId: string) => markServed(orderId)),
    reject: useStaffMutation(restaurantId, (v: { orderId: string; reason: string }) => rejectOrder(v.orderId, v.reason), "Bestelling geweigerd"),
    handle: useStaffMutation(restaurantId, (id: string) => handleRequest(id)),
    confirm: useStaffMutation(restaurantId, (sessionId: string) => confirmSession(sessionId), "Bestelling bevestigd"),
    pos: useStaffMutation(restaurantId, (v: { orderId: string; booked: boolean }) => setPosBooked(v.orderId, v.booked)),
    bookMany: useStaffMutation(
      restaurantId,
      async (orderIds: string[]) => {
        for (const id of orderIds) await setPosBooked(id, true);
      },
      "Ingeboekt in kassa",
    ),
    close: useStaffMutation(restaurantId, (v: { sessionId: string; confirmUnbooked: boolean }) => closeTable(v.sessionId, v.confirmUnbooked), "Tafel afgesloten"),
    order: useStaffMutation(
      restaurantId,
      (v: { tableId: string; lines: StaffOrderLine[]; clientRequestId: string }) => staffPlaceOrder(v.tableId, v.lines, v.clientRequestId),
      "Bestelling geplaatst",
    ),
  };
}

/** Pushes due orders to the POS while the staff view is open and refreshes the floor afterwards. */
export function useStaffPosQueue(restaurantId: string) {
  const qc = useQueryClient();
  usePosQueueRunner(restaurantId, () => void qc.invalidateQueries({ queryKey: keys.all(restaurantId) }));
}

export type StaffActions = ReturnType<typeof useStaffActions>;
