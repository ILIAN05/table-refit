import { useEffect, useMemo, useState } from "react";
import { Link, Outlet } from "@tanstack/react-router";
import {
  ChefHat,
  LayoutGrid,
  LayoutPanelTop,
  Monitor,
  Package,
  QrCode,
  Settings,
  Square,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { Toaster } from "@/components/ui/sonner";
import { LowStockNavBadge } from "@/features/inventory";
import { DashboardContext } from "../hooks";
import type { DashboardRestaurant } from "../types";
import { AccountBanner } from "./AccountBanner";

const STORAGE_KEY = "tablerefit:dashboard:restaurant";
const NAV = [
  { to: "/dashboard", label: "Vandaag", icon: LayoutGrid },
  { to: "/dashboard/menu", label: "Menu", icon: UtensilsCrossed },
  { to: "/dashboard/tables", label: "Tafels", icon: Square },
  { to: "/dashboard/qr", label: "QR-codes", icon: QrCode },
  { to: "/dashboard/inventory", label: "Voorraad", icon: Package },
  { to: "/dashboard/staff", label: "Personeel", icon: Users },
  { to: "/dashboard/pos", label: "Kassa", icon: Monitor },
  { to: "/dashboard/settings", label: "Instellingen", icon: Settings },
] as const;

const NAV_ITEM =
  "flex h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold text-muted-foreground hover:bg-muted hover:text-foreground";
const SCREEN_LINK =
  "flex h-11 items-center gap-3 rounded-xl bg-secondary px-3.5 text-[15px] font-semibold hover:bg-secondary/70";

export function DashboardLayout({ restaurants }: { restaurants: DashboardRestaurant[] }) {
  const [selectedId, setSelectedId] = useState(restaurants[0]!.id);
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved && restaurants.some((r) => r.id === saved)) setSelectedId(saved);
    } catch {
      // ignore restricted storage
    }
  }, [restaurants]);

  const value = useMemo(() => {
    const current = restaurants.find((r) => r.id === selectedId) ?? restaurants[0]!;
    return {
      restaurants,
      current,
      select: (id: string) => {
        setSelectedId(id);
        try {
          window.localStorage.setItem(STORAGE_KEY, id);
        } catch {
          // ignore restricted storage
        }
      },
    };
  }, [restaurants, selectedId]);

  return (
    <DashboardContext.Provider value={value}>
      <div className="min-h-screen bg-muted text-foreground">
        <Toaster position="top-center" />
        <AccountBanner restaurantId={value.current.id} />
        <div className="lg:flex">
          <aside className="flex flex-col gap-5 border-b border-border bg-card p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:py-6">
            <div className="flex items-center justify-between gap-3 px-2">
              <Link to="/" className="text-lg font-bold tracking-tight">
                Table ReFit
              </Link>
              <Link
                to="/login"
                className="text-sm font-semibold text-muted-foreground hover:text-foreground lg:hidden"
              >
                Account
              </Link>
            </div>
            {restaurants.length > 1 ? (
              <label className="flex flex-col gap-1.5 px-2 text-xs font-semibold text-muted-foreground">
                Restaurant
                <select
                  className="h-11 rounded-xl border border-input bg-card px-2.5 text-[15px] font-semibold text-foreground"
                  value={value.current.id}
                  onChange={(e) => value.select(e.target.value)}
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="px-2 text-[15px] font-semibold">{value.current.name}</p>
            )}
            <nav
              aria-label="Dashboard"
              className="-mx-1 flex gap-1 overflow-x-auto px-1 lg:flex-col lg:overflow-visible"
            >
              {NAV.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  activeOptions={{ exact: true }}
                  className={NAV_ITEM}
                  activeProps={{ className: "!bg-primary !text-primary-foreground" }}
                >
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {label}
                  {to === "/dashboard/inventory" && (
                    <LowStockNavBadge restaurantId={value.current.id} />
                  )}
                </Link>
              ))}
            </nav>
            <div className="mt-auto hidden flex-col gap-2 lg:flex">
              <p className="px-2 text-xs font-semibold text-muted-foreground">
                Schermen voor het personeel
              </p>
              <Link to="/staff" className={SCREEN_LINK}>
                <LayoutPanelTop className="h-[18px] w-[18px]" aria-hidden />
                Zaaloverzicht
              </Link>
              <Link to="/kitchen" className={SCREEN_LINK}>
                <ChefHat className="h-[18px] w-[18px]" aria-hidden />
                Keukenscherm
              </Link>
              <Link
                to="/login"
                className="mt-2 px-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
              >
                Account en afmelden
              </Link>
            </div>
          </aside>
          <main key={value.current.id} className="min-w-0 flex-1 p-4 sm:p-8 lg:p-10">
            <div className="mx-auto max-w-5xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </DashboardContext.Provider>
  );
}
