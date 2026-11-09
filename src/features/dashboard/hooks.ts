import { createContext, useContext } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  createTable, deleteTable, fetchRestaurant, fetchTables, regenerateToken, removeMedia,
  saveSettings, setTableActive, updateTable, uploadLogo,
} from "./api";
import { dashboardErrorText } from "./texts";
import type { DashboardRestaurant, RestaurantSettings } from "./types";

export type DashboardContextValue = {
  restaurants: DashboardRestaurant[];
  current: DashboardRestaurant;
  select: (id: string) => void;
};
export const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) throw new Error("useDashboard outside DashboardContext");
  return ctx;
}

const keys = {
  restaurant: (id: string) => ["dashboard", id, "restaurant"] as const,
  tables: (id: string) => ["dashboard", id, "tables"] as const,
};

export function useRestaurant(id: string) {
  return useQuery({ queryKey: keys.restaurant(id), queryFn: () => fetchRestaurant(id) });
}

export function useTables(id: string) {
  return useQuery({ queryKey: keys.tables(id), queryFn: () => fetchTables(id) });
}

function useDashMutation<V>(key: readonly unknown[], fn: (v: V) => Promise<unknown>, success?: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: () => {
      if (success) toast.success(success);
      return qc.invalidateQueries({ queryKey: key });
    },
    onError: (e) => toast.error(dashboardErrorText(e)),
  });
}

export function useSaveSettings(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: RestaurantSettings) => saveSettings(id, s),
    onSuccess: () => {
      toast.success("Instellingen opgeslagen");
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
    onError: (e) => toast.error(dashboardErrorText(e)),
  });
}

export function useUploadLogo(id: string) {
  return useMutation({ mutationFn: (file: File) => uploadLogo(id, file), onError: (e) => toast.error(dashboardErrorText(e)) });
}

export function useRemoveMedia() {
  return useMutation({ mutationFn: removeMedia });
}

export function useTableActions(id: string) {
  const k = keys.tables(id);
  return {
    create: useDashMutation(k, (v: { number: number; area: string }) => createTable(id, v.number, v.area), "Tafel toegevoegd"),
    update: useDashMutation(k, (v: { tableId: string; number: number; area: string }) => updateTable(v.tableId, v.number, v.area), "Tafel bijgewerkt"),
    setActive: useDashMutation(k, (v: { tableId: string; active: boolean }) => setTableActive(v.tableId, v.active)),
    remove: useDashMutation(k, (tableId: string) => deleteTable(tableId), "Tafel verwijderd"),
    regenerate: useDashMutation(k, (tableId: string) => regenerateToken(tableId), "Nieuwe QR-code aangemaakt"),
  };
}
export type TableActions = ReturnType<typeof useTableActions>;
