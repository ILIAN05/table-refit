import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMenu, useTableContext, useVisit } from "@/features/guest/hooks";
import type { OrderStatus } from "./api";
import { buildStationLookup, roundsToPreviewTickets, tableNumberFromToken } from "./demo-preview";

/**
 * Feeds the interactive demo kitchen preview using the validated guest RPCs for `token`,
 * with instant same-origin storage sync when an order is placed in the guest phone iframe.
 */
export function useDemoPreview(token: string, onNewOrder?: () => void) {
  const tableNumber = tableNumberFromToken(token);
  const context = useTableContext(token);
  const valid = Boolean(context.data);
  const menu = useMenu(token, valid);
  const visit = useVisit(token, valid);
  const [overrides, setOverrides] = useState<Record<string, OrderStatus>>({});

  // Immediately refetch the table visit when the guest phone iframe clears its cart on order success
  const { refetch: refetchVisit } = visit;
  useEffect(() => {
    const cartKey = `tablerefit:cart:${token}`;
    const onStorage = (e: StorageEvent) => {
      if (e.key === cartKey && e.newValue === "[]") void refetchVisit();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [token, refetchVisit]);

  const tickets = useMemo(
    () => roundsToPreviewTickets(visit.data?.rounds ?? [], tableNumber, overrides),
    [visit.data?.rounds, tableNumber, overrides],
  );

  const stationOf = useMemo(() => buildStationLookup(menu.data), [menu.data]);

  const notifyRef = useRef(onNewOrder);
  useEffect(() => {
    notifyRef.current = onNewOrder;
  }, [onNewOrder]);

  const seenToken = useRef<string | null>(null);
  const seenIds = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!visit.data) return;
    const newIds = visit.data.rounds.filter((r) => r.status === "new").map((r) => r.order_id);
    if (seenToken.current !== token) {
      seenToken.current = token;
      seenIds.current = new Set(newIds);
      return;
    }
    if (newIds.some((id) => !seenIds.current.has(id))) {
      notifyRef.current?.();
    }
    seenIds.current = new Set([...seenIds.current, ...newIds]);
  }, [token, visit.data]);

  const setTicketStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOverrides((prev) => ({ ...prev, [orderId]: status }));
  }, []);

  const resetOverrides = useCallback(() => setOverrides({}), []);
  const hasOverrides = Object.keys(overrides).length > 0;

  return {
    restaurantName: context.data?.restaurant.name ?? "Bistro Devil's breath",
    tableNumber,
    tickets,
    stationOf,
    isLoading: context.isPending || (valid && visit.isPending),
    hasOverrides,
    setTicketStatus,
    resetOverrides,
  };
}
