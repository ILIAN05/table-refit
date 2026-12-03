import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { SoundBanner } from "@/features/kitchen/components/SoundBanner";
import { useNow } from "@/features/kitchen/hooks";
import { useOrderSound } from "@/features/kitchen/useDeviceFeatures";
import { alertIds, posProblems, sortFloor } from "./floor-logic";
import { bookingCount } from "./booking-logic";
import { useBookings, useFloor, useStaffActions, useStaffPosQueue } from "./floor-hooks";
import type { StaffAccess } from "./types";
import { RestaurantPicker } from "./components/RestaurantPicker";
import { STAFF_RESTAURANT_KEY } from "./staff-api";
import { BookingQueue } from "./components/BookingQueue";
import { TableCard } from "./components/TableCard";
import { TableDetailSheet } from "./components/TableDetailSheet";
import { ConnectionBanner } from "@/components/ConnectionBanner";

export function StaffPage({ access }: { access: StaffAccess }) {
  const { restaurantId } = access;
  const floor = useFloor(restaurantId);
  const actions = useStaffActions(restaurantId);
  const sound = useOrderSound("staff");
  const now = useNow();
  const [openTable, setOpenTable] = useState<string | null>(null);
  const [view, setView] = useState<"tables" | "till">("tables");
  const bookings = useBookings(restaurantId);
  useStaffPosQueue(restaurantId);

  // sound + vibration on a new request, a newly arrived order or a newly ready order (not on first load)
  const seen = useRef<Set<string> | null>(null);
  const { play } = sound;
  useEffect(() => {
    if (!floor.data) return;
    const ids = alertIds(floor.data);
    const previous = seen.current;
    if (previous && ids.some((id) => !previous.has(id))) play();
    seen.current = new Set([...(seen.current ?? []), ...ids]);
  }, [floor.data, play]);

  const sorted = useMemo(() => sortFloor(floor.data ?? [], now), [floor.data, now]);
  const toBook = bookingCount(bookings.data ?? []);
  const busy = actions.pos.isPending || actions.bookMany.isPending;
  const posProblemCount = useMemo(() => (floor.data ?? []).reduce((n, t) => n + posProblems(t.orders), 0), [floor.data]);

  return (
    <div className="min-h-screen bg-muted text-foreground">
      <Toaster position="top-center" />
      <ConnectionBanner show={!floor.connected} />
      <SoundBanner blocked={sound.blocked} muted={sound.muted} onEnable={() => void sound.enable()} />
      {/* sticky: Geluid and Account stay reachable while scrolling through the tables on a phone */}
      <div className="sticky top-0 z-30 bg-card">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3 sm:px-6">
          <h1 className="text-[26px] font-bold tracking-[-0.03em]">Zaal</h1>
          <div className="flex flex-wrap gap-2">
            <RestaurantPicker choices={access.choices} currentId={restaurantId} storageKey={STAFF_RESTAURANT_KEY} />
            <Button type="button" onClick={sound.toggleMute} aria-pressed={!sound.muted} className="h-11 bg-secondary px-4 text-[15px] text-secondary-foreground hover:bg-secondary/70">
              {sound.muted ? <BellOff aria-hidden /> : <Bell aria-hidden />}
              {sound.muted ? "Geluid uit" : "Geluid aan"}
            </Button>
            <Link to="/login" className="flex h-11 items-center rounded-full bg-secondary px-4 text-[15px] font-semibold text-secondary-foreground">
              Account
            </Link>
          </div>
        </header>
        <nav aria-label="Weergave" className="flex gap-2 border-b border-border bg-card px-4 pb-3 sm:px-6">
          {([["tables", "Tafels"], ["till", "In te boeken"]] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={`h-11 rounded-full px-5 text-[15px] font-semibold ${
                view === id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
              }`}
            >
              {label}
              {id === "till" && toBook > 0 && ` (${toBook})`}
            </button>
          ))}
        </nav>
      </div>
      <main className="p-4 sm:p-6">
        {floor.isLoading && <p className="text-muted-foreground">Laden…</p>}
        {floor.isError && <p className="text-destructive">De tafels konden niet geladen worden. Probeer opnieuw.</p>}
        {posProblemCount > 0 && (
          <p role="alert" className="mb-4 rounded-2xl bg-warning/10 p-4 font-semibold text-warning">
            {posProblemCount === 1 ? "1 bestelling is" : `${posProblemCount} bestellingen zijn`} niet in de kassa geraakt. Open de tafel om opnieuw te proberen.
          </p>
        )}
        {view === "tables" ? (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {sorted.map(({ table, status }) => (
              <TableCard key={table.table_id} table={table} status={status} now={now} onOpen={() => setOpenTable(table.table_id)} />
            ))}
          </div>
        ) : bookings.isLoading ? (
          <p className="text-muted-foreground">Laden…</p>
        ) : bookings.isError ? (
          <p className="text-destructive">De lijst kon niet geladen worden. Probeer opnieuw.</p>
        ) : (
          <BookingQueue
            tables={bookings.data ?? []}
            now={now}
            busy={busy}
            onBook={(orderId) => actions.pos.mutate({ orderId, booked: true })}
            onBookTable={(orderIds) => actions.bookMany.mutate(orderIds)}
          />
        )}
      </main>
      <TableDetailSheet restaurantId={restaurantId} tableId={openTable} now={now} actions={actions} onClose={() => setOpenTable(null)} />
    </div>
  );
}
