import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { usePosQueueRunner } from "@/features/pos";
import { KITCHEN_RESTAURANT_KEY, type KitchenAccess, type OrderStatus, type Ticket } from "./api";
import { useKitchenData, useNow, useSetStatus, useToggleAvailability, useToggleOrdering } from "./hooks";
import { filterTickets, type StationFilter } from "./logic";
import { ChevronRight } from "lucide-react";
import { useOrderSound, useWakeLock } from "./useDeviceFeatures";
import { KitchenTopBar } from "./components/KitchenTopBar";
import { SoundBanner } from "./components/SoundBanner";
import { TicketCard } from "./components/TicketCard";
import { StepHeader } from "./components/StepHeader";
import { CancelDialog } from "./components/CancelDialog";
import { AvailabilityPanel } from "./components/AvailabilityPanel";
import { RestaurantPicker } from "@/features/staff/components/RestaurantPicker";
import { ConnectionBanner } from "@/components/ConnectionBanner";

const COLUMNS = ["new", "in_preparation", "ready"] as const satisfies readonly OrderStatus[];

export function KitchenPage({ access }: { access: KitchenAccess }) {
  const { restaurantId, role } = access;
  const { tickets, menu, restaurant, connected } = useKitchenData(restaurantId);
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

  const stationOf = useMemo(() => {
    const map = new Map((menu.data ?? []).map((i) => [i.id, i.station]));
    return (id: string) => map.get(id);
  }, [menu.data]);
  const visible = useMemo(() => filterTickets(tickets.data ?? [], station, stationOf), [tickets.data, station, stationOf]);
  const mixedIds = useMemo(() => {
    if (station === "all" || !tickets.data) return new Set<string>();
    const fullCount = new Map(tickets.data.map((t) => [t.id, t.items.length]));
    return new Set(visible.filter((t) => (fullCount.get(t.id) ?? 0) > t.items.length).map((t) => t.id));
  }, [station, tickets.data, visible]);

  // sound + vibration when a ticket for this station appears that we haven't seen before (not on first load)
  const seen = useRef<Set<string> | null>(null);
  const { play } = sound;
  useEffect(() => {
    if (!tickets.data) return;
    const ids = visible.filter((t) => t.status === "new").map((t) => t.id);
    if (seen.current && ids.some((id) => !seen.current!.has(id))) play();
    seen.current = new Set([...(seen.current ?? []), ...ids]);
  }, [tickets.data, visible, play]);

  const r = restaurant.data;
  return (
    <div className="flex min-h-dvh flex-col bg-muted md:h-screen">
      <ConnectionBanner show={!connected} />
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

      {/* phone: swipe sideways between the three steps; tablet/desktop: all three side by side */}
      <main className="flex flex-1 snap-x snap-mandatory gap-3 overflow-x-auto p-4 sm:px-6 md:grid md:snap-none md:grid-cols-[1fr_1.75rem_1fr_1.75rem_1fr] md:gap-1 md:overflow-hidden">
        {COLUMNS.map((status, i) => {
          const list = visible.filter((t) => t.status === status);
          return (
            <Fragment key={status}>
              {i > 0 && (
                <div aria-hidden className="hidden h-[79px] items-center justify-center pt-3 text-muted-foreground md:flex">
                  <ChevronRight className="h-7 w-7" strokeWidth={2.5} />
                </div>
              )}
              <section className="flex min-h-0 w-[85%] shrink-0 snap-start flex-col md:w-auto">
                <div className="pb-3 pt-3">
                  <StepHeader status={status} step={i + 1} count={list.length} />
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto pb-3">
                  {list.map((t) => (
                    <TicketCard key={t.id} ticket={t} now={now} role={role}
                      warn={r?.kitchen_warn_minutes ?? 10} alert={r?.kitchen_alert_minutes ?? 20}
                      busy={setStatus.isPending}
                      hasOtherStation={mixedIds.has(t.id)}
                      onStatus={(s) => setStatus.mutate({ orderId: t.id, status: s })}
                      onCancel={() => setCancelling(t)} />
                  ))}
                  {list.length === 0 && <p className="py-8 text-center text-muted-foreground">Geen bestellingen</p>}
                </div>
              </section>
            </Fragment>
          );
        })}
      </main>

      <CancelDialog tableNumber={cancelling?.table_number ?? null} busy={setStatus.isPending}
        warning={cancelling && mixedIds.has(cancelling.id) ? "Let op: deze ronde bevat ook items van de andere afdeling. Annuleren annuleert de volledige bestelling." : undefined}
        onClose={() => setCancelling(null)}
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
