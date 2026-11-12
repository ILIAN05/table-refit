import { useEffect, useMemo, useRef, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { usePosQueueRunner } from "@/features/pos";
import { KITCHEN_RESTAURANT_KEY, type KitchenAccess, type OrderStatus, type Ticket } from "./api";
import { useKitchenData, useNow, useSetStatus, useToggleAvailability, useToggleOrdering } from "./hooks";
import { filterTickets, type StationFilter } from "./logic";
import { STATUS_LABELS } from "./texts";
import { useOrderSound, useWakeLock } from "./useDeviceFeatures";
import { KitchenTopBar } from "./components/KitchenTopBar";
import { SoundBanner } from "./components/SoundBanner";
import { TicketCard } from "./components/TicketCard";
import { CancelDialog } from "./components/CancelDialog";
import { AvailabilityPanel } from "./components/AvailabilityPanel";
import { RestaurantPicker } from "@/features/staff/components/RestaurantPicker";

const COLUMNS: OrderStatus[] = ["new", "in_preparation", "ready"];

export function KitchenPage({ access }: { access: KitchenAccess }) {
  const { restaurantId, role } = access;
  const { tickets, menu, restaurant } = useKitchenData(restaurantId);
  const setStatus = useSetStatus(restaurantId);
  const toggleOrdering = useToggleOrdering(restaurantId);
  const toggleAvailability = useToggleAvailability(restaurantId);
  const sound = useOrderSound();
  const now = useNow();
  useWakeLock();
  usePosQueueRunner(restaurantId);

  const [station, setStation] = useState<StationFilter>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cancelling, setCancelling] = useState<Ticket | null>(null);

  // sound + vibration when a ticket appears that we haven't seen before (not on first load)
  const seen = useRef<Set<string> | null>(null);
  const { play } = sound;
  useEffect(() => {
    if (!tickets.data) return;
    const ids = tickets.data.filter((t) => t.status === "new").map((t) => t.id);
    if (seen.current && ids.some((id) => !seen.current!.has(id))) play();
    seen.current = new Set([...(seen.current ?? []), ...ids]);
  }, [tickets.data, play]);

  const stationOf = useMemo(() => {
    const map = new Map((menu.data ?? []).map((i) => [i.id, i.station]));
    return (id: string) => map.get(id);
  }, [menu.data]);
  const visible = useMemo(() => filterTickets(tickets.data ?? [], station, stationOf), [tickets.data, station, stationOf]);

  const r = restaurant.data;
  return (
    <div className="flex h-screen flex-col bg-background">
      <KitchenTopBar
        name={r?.name ?? ""}
        orderingEnabled={r?.ordering_enabled ?? true}
        onToggleOrdering={(enabled) => toggleOrdering.mutate(enabled)}
        station={station}
        onStation={setStation}
        muted={sound.muted}
        onToggleMute={sound.toggleMute}
        onOpenMenu={() => setMenuOpen(true)}
      />
      {access.choices.length > 1 && (
        <div className="flex items-center justify-end gap-2 border-b border-border px-4 py-2 text-muted-foreground">
          Restaurant: <RestaurantPicker choices={access.choices} currentId={restaurantId} storageKey={KITCHEN_RESTAURANT_KEY} />
        </div>
      )}
      <SoundBanner blocked={sound.blocked} muted={sound.muted} onEnable={() => void sound.enable()} />
      {r && !r.ordering_enabled && (
        <div className="bg-destructive px-4 py-2 text-center text-lg font-bold text-destructive-foreground">Bestellen is gepauzeerd – gasten kunnen nu niet bestellen</div>
      )}

      <main className="grid flex-1 grid-cols-3 gap-4 overflow-hidden p-4">
        {COLUMNS.map((status) => {
          const list = visible.filter((t) => t.status === status);
          return (
            <section key={status} className="flex min-h-0 flex-col rounded-2xl bg-muted/40">
              <h2 className="flex items-center justify-between px-4 py-3 text-xl font-bold text-foreground">
                {STATUS_LABELS[status]}
                <span className="rounded-full bg-secondary px-3 py-0.5 text-base text-secondary-foreground">{list.length}</span>
              </h2>
              <div className="flex-1 space-y-3 overflow-y-auto px-3 pb-3">
                {list.map((t) => (
                  <TicketCard key={t.id} ticket={t} now={now} role={role}
                    warn={r?.kitchen_warn_minutes ?? 10} alert={r?.kitchen_alert_minutes ?? 20}
                    busy={setStatus.isPending}
                    onStatus={(s) => setStatus.mutate({ orderId: t.id, status: s })}
                    onCancel={() => setCancelling(t)} />
                ))}
                {list.length === 0 && <p className="py-8 text-center text-muted-foreground">Geen bestellingen</p>}
              </div>
            </section>
          );
        })}
      </main>

      <CancelDialog tableNumber={cancelling?.table_number ?? null} busy={setStatus.isPending} onClose={() => setCancelling(null)}
        onConfirm={(reason) => {
          if (!cancelling) return;
          setStatus.mutate({ orderId: cancelling.id, status: "cancelled", reason }, { onSuccess: () => setCancelling(null) });
        }} />
      <AvailabilityPanel open={menuOpen} onOpenChange={setMenuOpen} items={menu.data ?? []}
        onToggle={(id, available) => toggleAvailability.mutate({ id, available })} />
      <Toaster position="top-center" />
    </div>
  );
}
