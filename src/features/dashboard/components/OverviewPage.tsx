import { useMemo } from "react";
import { Switch } from "@/components/ui/switch";
import { useLowStockCount } from "@/features/inventory";
import { useNow } from "@/features/kitchen/hooks";
import { useFloor } from "@/features/staff/floor-hooks";
import { useDashboard, useRestaurant } from "../hooks";
import { attentionItems, occupiedCount, todayStats } from "../overview-logic";
import { useSetOrdering, useTodayOrders } from "../overview-hooks";
import { AttentionList } from "./AttentionList";
import { SetupChecklist } from "./SetupChecklist";

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-3xl bg-card p-6">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-4xl font-bold tracking-[-0.04em]">{value}</p>
      <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
    </div>
  );
}

const today = () =>
  new Date().toLocaleDateString("nl-BE", { weekday: "long", day: "numeric", month: "long" });

export function OverviewPage() {
  const { current } = useDashboard();
  const restaurant = useRestaurant(current.id);
  const floor = useFloor(current.id);
  const orders = useTodayOrders(current.id);
  const lowStock = useLowStockCount(current.id);
  const setOrdering = useSetOrdering(current.id);
  const now = useNow(30_000);

  const stats = useMemo(() => todayStats(orders.data ?? []), [orders.data]);
  const attention = useMemo(() => attentionItems(floor.data ?? [], now), [floor.data, now]);
  const tables = floor.data ?? [];
  const ordering = restaurant.data?.ordering_enabled ?? true;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[15px] capitalize text-muted-foreground">{today()}</p>
          <h1 className="mt-1 text-4xl font-bold tracking-[-0.035em]">Vandaag</h1>
        </div>
        <label className="flex items-center gap-3 rounded-full border border-border bg-card py-2 pl-5 pr-2 font-semibold">
          {ordering ? "Gasten kunnen bestellen" : "Bestellen is gepauzeerd"}
          <Switch
            checked={ordering}
            disabled={!restaurant.data || setOrdering.isPending}
            onCheckedChange={(v) => setOrdering.mutate(v)}
            aria-label="Bestellen aan of uit"
          />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Bestellingen" value={orders.data ? String(stats.orders) : "–"} sub="vandaag" />
        <Stat
          label="Bezette tafels"
          value={floor.data ? `${occupiedCount(tables)} / ${tables.length}` : "–"}
          sub="nu"
        />
        <Stat
          label="Gem. bereidingstijd"
          value={stats.avgPrepMinutes === null ? "–" : `${stats.avgPrepMinutes} min`}
          sub="vandaag"
        />
        <Stat label="Lage voorraad" value={String(lowStock)} sub="ingrediënten" />
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <AttentionList items={attention} loading={floor.isPending} />
        </div>
        <div className="lg:col-span-2">
          <SetupChecklist restaurantId={current.id} />
        </div>
      </div>
    </div>
  );
}
