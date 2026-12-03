import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createServiceRequest, fetchMenu, fetchTableContext, fetchVisit, placeOrder, GuestError } from "./api";
import type { CartLine, PaymentPreference, ServiceType } from "./types";

const keys = {
  context: (t: string) => ["guest", t, "context"] as const,
  menu: (t: string) => ["guest", t, "menu"] as const,
  visit: (t: string) => ["guest", t, "visit"] as const,
};

// Polling stops automatically while the tab is hidden (refetchIntervalInBackground = false).
const FINAL_CODES = ["INVALID_TOKEN", "RESTAURANT_SUSPENDED"];
const noRetryOnToken = (count: number, err: Error) =>
  !(err instanceof GuestError && FINAL_CODES.includes(err.code)) && count < 2;

export function useTableContext(token: string) {
  return useQuery({ queryKey: keys.context(token), queryFn: () => fetchTableContext(token), refetchInterval: 10_000, retry: noRetryOnToken });
}

export function useMenu(token: string, enabled: boolean) {
  return useQuery({ queryKey: keys.menu(token), queryFn: () => fetchMenu(token), refetchInterval: 10_000, enabled, retry: noRetryOnToken });
}

export function useVisit(token: string, enabled: boolean) {
  return useQuery({ queryKey: keys.visit(token), queryFn: () => fetchVisit(token), refetchInterval: 5_000, enabled, retry: noRetryOnToken });
}

export function usePlaceOrder(token: string) {
  const qc = useQueryClient();
  return useMutation({
    networkMode: "always",
    mutationFn: ({ lines, clientRequestId }: { lines: CartLine[]; clientRequestId: string }) =>
      placeOrder(token, lines, clientRequestId),
    onSettled: () => {
      qc.invalidateQueries({ queryKey: keys.visit(token) });
      qc.invalidateQueries({ queryKey: keys.menu(token) });
      qc.invalidateQueries({ queryKey: keys.context(token) });
    },
  });
}

export function useServiceRequest(token: string) {
  return useMutation({
    networkMode: "always",
    mutationFn: ({ type, payment }: { type: ServiceType; payment: PaymentPreference | null }) =>
      createServiceRequest(token, type, payment),
  });
}
