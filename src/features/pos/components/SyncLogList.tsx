import { useSyncLog } from "../hooks";
import { ACTION_LABEL } from "../texts";

const dateTime = new Intl.DateTimeFormat("nl-BE", { dateStyle: "short", timeStyle: "medium" });

export function SyncLogList({ restaurantId }: { restaurantId: string }) {
  const log = useSyncLog(restaurantId);
  return (
    <section className="space-y-2">
      <h3 className="text-lg font-semibold">Logboek (laatste 50)</h3>
      {log.isLoading && <p className="text-muted-foreground">Laden…</p>}
      {log.data?.length === 0 && (
        <p className="text-muted-foreground">Nog niets naar de kassa gestuurd.</p>
      )}
      <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
        {(log.data ?? []).map((row) => (
          <li key={row.id} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 p-3">
            <span className="w-36 text-sm text-muted-foreground">
              {dateTime.format(new Date(row.created_at))}
            </span>
            <span className="font-semibold">{ACTION_LABEL[row.action] ?? row.action}</span>
            {row.order_id && (
              <span className="text-sm text-muted-foreground">#{row.order_id.slice(0, 8)}</span>
            )}
            <span className="text-sm text-muted-foreground">poging {row.attempt}</span>
            <span
              className={`ml-auto rounded-full px-3 py-0.5 text-sm font-semibold ${
                row.success
                  ? "bg-primary text-primary-foreground"
                  : "bg-warning text-warning-foreground"
              }`}
            >
              {row.success ? "Gelukt" : "Mislukt"}
            </span>
            {row.error && <p className="w-full text-sm text-warning">{row.error}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
