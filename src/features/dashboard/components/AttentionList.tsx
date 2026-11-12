import { Link } from "@tanstack/react-router";
import { minutesLabel, type AttentionItem } from "../overview-logic";

export function AttentionList({ items, loading }: { items: AttentionItem[]; loading: boolean }) {
  return (
    <section className="rounded-3xl bg-card p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Tafels die aandacht vragen</h2>
        <Link
          to="/staff"
          className="text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          Naar zaaloverzicht
        </Link>
      </div>
      {loading ? (
        <p className="mt-4 text-muted-foreground">Laden…</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-muted-foreground">Alles rustig: geen tafel wacht op iets.</p>
      ) : (
        <ul className="mt-2">
          {items.map((item) => (
            <li
              key={item.tableId}
              className="flex items-center gap-4 border-b border-border py-3.5 last:border-0"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary font-bold">
                {item.number}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.what}</p>
                <p className="text-sm text-muted-foreground">{minutesLabel(item.minutes)}</p>
              </div>
              <span
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${item.urgent ? "bg-primary text-primary-foreground" : "bg-secondary"}`}
              >
                {item.badge}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
