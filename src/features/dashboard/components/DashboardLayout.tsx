import { useEffect, useMemo, useState } from "react";
import { Link, Outlet } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { LowStockNavBadge } from "@/features/inventory";
import { DashboardContext } from "../hooks";
import type { DashboardRestaurant } from "../types";
import { AccountBanner } from "./AccountBanner";

const STORAGE_KEY = "tablerefit:dashboard:restaurant";
const NAV = [
  { to: "/dashboard", label: "Instellingen" },
  { to: "/dashboard/menu", label: "Menu" },
  { to: "/dashboard/tables", label: "Tafels" },
  { to: "/dashboard/qr", label: "QR-codes" },
  { to: "/dashboard/inventory", label: "Voorraad" },
  { to: "/dashboard/pos", label: "Kassa" },
  { to: "/dashboard/staff", label: "Personeel" },
] as const;

export function DashboardLayout({ restaurants }: { restaurants: DashboardRestaurant[] }) {
  const [selectedId, setSelectedId] = useState(restaurants[0]!.id);
  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && restaurants.some((r) => r.id === saved)) setSelectedId(saved);
  }, [restaurants]);

  const value = useMemo(() => {
    const current = restaurants.find((r) => r.id === selectedId) ?? restaurants[0]!;
    return {
      restaurants,
      current,
      select: (id: string) => {
        setSelectedId(id);
        window.localStorage.setItem(STORAGE_KEY, id);
      },
    };
  }, [restaurants, selectedId]);

  return (
    <DashboardContext.Provider value={value}>
      <div className="min-h-screen bg-background text-foreground">
        <Toaster position="top-center" />
        <AccountBanner restaurantId={value.current.id} />
        <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
          <h1 className="mr-auto text-2xl font-bold">Dashboard</h1>
          {restaurants.length > 1 ? (
            <select
              aria-label="Restaurant kiezen"
              className="h-12 rounded-xl border border-border bg-card px-3 text-base"
              value={value.current.id}
              onChange={(e) => value.select(e.target.value)}
            >
              {restaurants.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          ) : (
            <span className="text-lg font-semibold">{value.current.name}</span>
          )}
          <Link to="/login" className="flex h-12 items-center rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground">Account</Link>
        </header>
        <nav className="flex gap-2 overflow-x-auto border-b border-border px-4 py-2">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: true }}
              className="flex h-12 items-center rounded-xl px-4 font-semibold text-muted-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground" }}
            >
              {n.label}
              {n.to === "/dashboard/inventory" && <LowStockNavBadge restaurantId={value.current.id} />}
            </Link>
          ))}
        </nav>
        <main key={value.current.id} className="mx-auto max-w-4xl p-4">
          <Outlet />
        </main>
      </div>
    </DashboardContext.Provider>
  );
}
