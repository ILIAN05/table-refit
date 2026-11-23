import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { AccountStatus, AdminRestaurant } from "../api";
import { useSetAccountStatus } from "../hooks";
import { STATUS_LABEL, adminErrorText } from "../texts";

const STATUS_STYLE: Record<AccountStatus, string> = {
  trial: "bg-secondary text-secondary-foreground",
  active: "bg-primary text-primary-foreground",
  suspended: "bg-destructive text-destructive-foreground",
};

export function RestaurantRow({
  restaurant,
  onSuspend,
  onEngrave,
}: {
  restaurant: AdminRestaurant;
  onSuspend: (r: AdminRestaurant) => void;
  onEngrave: (r: AdminRestaurant) => void;
}) {
  const setStatus = useSetAccountStatus();
  const r = restaurant;

  const change = (status: AccountStatus) => {
    if (status === r.account_status) return;
    if (status === "suspended") return onSuspend(r);
    setStatus.mutate(
      { id: r.id, status },
      {
        onSuccess: () => toast.success(`${r.name}: ${STATUS_LABEL[status]}`),
        onError: (e) => toast.error(adminErrorText(e)),
      },
    );
  };

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="mr-auto min-w-0">
        <p className="flex items-center gap-2 text-lg font-semibold">
          {r.name}
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_STYLE[r.account_status]}`}
          >
            {STATUS_LABEL[r.account_status]}
          </span>
          {r.is_demo && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs">Demo</span>}
        </p>
        <p className="truncate text-sm text-muted-foreground">
          {r.owner_emails.length ? r.owner_emails.join(", ") : "Geen eigenaar"}
        </p>
        <p className="text-sm text-muted-foreground">
          {r.active_table_count} actieve tafels · {r.orders_last_30_days} bestellingen (30 dagen) ·
          sinds {new Date(r.created_at).toLocaleDateString("nl-BE")}
        </p>
      </div>
      <Button variant="secondary" className="h-12" onClick={() => onEngrave(r)}>
        Graveerbestanden
      </Button>
      <select
        aria-label={`Status van ${r.name}`}
        className="h-12 rounded-xl border border-border bg-background px-3 text-base"
        value={r.account_status}
        disabled={setStatus.isPending}
        onChange={(e) => change(e.target.value as AccountStatus)}
      >
        {(Object.keys(STATUS_LABEL) as AccountStatus[]).map((s) => (
          <option key={s} value={s}>
            {STATUS_LABEL[s]}
          </option>
        ))}
      </select>
    </li>
  );
}
