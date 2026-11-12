import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { Toaster } from "@/components/ui/sonner";
import { SoundBanner } from "@/features/kitchen/components/SoundBanner";
import { useNow } from "@/features/kitchen/hooks";
import { useOrderSound } from "@/features/kitchen/useDeviceFeatures";
import { alertIds, posProblems, sortFloor } from "./floor-logic";
import { useFloor, useStaffActions, useStaffPosQueue } from "./floor-hooks";
import type { StaffAccess } from "./types";
import { RestaurantPicker } from "./components/RestaurantPicker";
import { STAFF_RESTAURANT_KEY } from "./staff-api";
import { TableCard } from "./components/TableCard";
import { TableDetailSheet } from "./components/TableDetailSheet";

export function StaffPage({ access }: { access: StaffAccess }) {
  const { restaurantId } = access;
  const floor = useFloor(restaurantId);
  const actions = useStaffActions(restaurantId);
  const sound = useOrderSound("staff");
  const now = useNow();
  const [openTable, setOpenTable] = useState<string | null>(null);
  useStaffPosQueue(restaurantId);

  // sound + vibration on a new request or a newly ready order (not on first load)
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
  const posProblemCount = useMemo(() => (floor.data ?? []).reduce((n, t) => n + posProblems(t.orders), 0), [floor.data]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-center" />
      <SoundBanner blocked={sound.blocked} muted={sound.muted} onEnable={() => void sound.enable()} />
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <h1 className="text-2xl font-bold">Zaaloverzicht</h1>
        <div className="flex flex-wrap gap-2">
          <RestaurantPicker choices={access.choices} currentId={restaurantId} storageKey={STAFF_RESTAURANT_KEY} />
          <Button type="button" onClick={sound.toggleMute} className="h-12 rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground">
            {sound.muted ? "🔇 Geluid uit" : "🔔 Geluid aan"}
          </Button>
          <Link to="/login" className="flex h-12 items-center rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground">
            Account
          </Link>
        </div>
      </header>
      <main className="p-4">
        {floor.isLoading && <p className="text-muted-foreground">Laden…</p>}
        {floor.isError && <p className="text-destructive">De tafels konden niet geladen worden. Probeer opnieuw.</p>}
        {posProblemCount > 0 && (
          <p role="alert" className="mb-3 rounded-2xl border border-warning bg-warning/10 p-4 font-semibold text-warning">
            {posProblemCount === 1 ? "1 bestelling is" : `${posProblemCount} bestellingen zijn`} niet in de kassa geraakt. Open de tafel om opnieuw te proberen.
          </p>
        )}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sorted.map(({ table, status }) => (
            <TableCard key={table.table_id} table={table} status={status} now={now} onOpen={() => setOpenTable(table.table_id)} />
          ))}
        </div>
      </main>
      <TableDetailSheet restaurantId={restaurantId} tableId={openTable} now={now} actions={actions} onClose={() => setOpenTable(null)} />
    </div>
  );
}
