import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchMenu } from "@/features/guest/api";
import {
  closeTable, confirmSession, fetchFloor, fetchTableDetail, handleRequest, markServed,
  rejectOrder, setPosBooked, staffPlaceOrder, subscribeToFloor,
} from "./staff-api";
import { staffErrorText } from "./texts";
import type { StaffOrderLine } from "./types";

const keys = {
  all: (r: string) => ["staff", r] as const,
  floor: (r: string) => ["staff", r, "floor"] as const,
  detail: (r: string, t: string) => ["staff", r, "detail", t] as const,
};

export function useFloor(restaurantId: string) {
  const qc = useQueryClient();
  const floor = useQuery({ queryKey: keys.floor(restaurantId), queryFn: () => fetchFloor(restaurantId), refetchInterval: 30_000 });
  useEffect(
    () => subscribeToFloor(restaurantId, () => void qc.invalidateQueries({ queryKey: keys.all(restaurantId) })),
    [restaurantId, qc],
  );
  return floor;
}

export function useTableDetail(restaurantId: string, tableId: string | null) {
  return useQuery({
    queryKey: keys.detail(restaurantId, tableId ?? ""),
    queryFn: () => fetchTableDetail(tableId!),
    enabled: !!tableId,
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
  return {
    served: useStaffMutation(restaurantId, (orderId: string) => markServed(orderId)),
    reject: useStaffMutation(restaurantId, (v: { orderId: string; reason: string }) => rejectOrder(v.orderId, v.reason), "Bestelling geweigerd"),
    handle: useStaffMutation(restaurantId, (id: string) => handleRequest(id)),
    confirm: useStaffMutation(restaurantId, (sessionId: string) => confirmSession(sessionId), "Bestelling bevestigd"),
    pos: useStaffMutation(restaurantId, (v: { orderId: string; booked: boolean }) => setPosBooked(v.orderId, v.booked)),
    close: useStaffMutation(restaurantId, (v: { sessionId: string; confirmUnbooked: boolean }) => closeTable(v.sessionId, v.confirmUnbooked), "Tafel afgesloten"),
    order: useStaffMutation(
      restaurantId,
      (v: { tableId: string; lines: StaffOrderLine[]; clientRequestId: string }) => staffPlaceOrder(v.tableId, v.lines, v.clientRequestId),
      "Bestelling geplaatst",
    ),
  };
}

export type StaffActions = ReturnType<typeof useStaffActions>;
