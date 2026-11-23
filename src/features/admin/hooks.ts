import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createRestaurant,
  fetchAdminRestaurants,
  fetchAdminTables,
  setAccountStatus,
  type AccountStatus,
} from "./api";

const key = ["admin", "restaurants"] as const;

export function useAdminRestaurants() {
  return useQuery({ queryKey: key, queryFn: fetchAdminRestaurants });
}

export function useCreateRestaurant() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ name, ownerEmail }: { name: string; ownerEmail: string }) =>
      createRestaurant(name, ownerEmail),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export function useSetAccountStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AccountStatus }) =>
      setAccountStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: key }),
  });
}

export function useAdminTables(restaurantId: string, enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "tables", restaurantId],
    queryFn: () => fetchAdminTables(restaurantId),
    enabled,
  });
}
