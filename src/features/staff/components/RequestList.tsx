import { Button } from "@/components/ui/button";
import type { FloorRequest } from "../types";

const time = (iso: string) => new Date(iso).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" });

function label(r: FloorRequest) {
  if (r.type === "call_waiter") return "Ober geroepen";
  const pay = r.payment_preference === "cash" ? " – cash" : r.payment_preference === "card" ? " – kaart" : "";
  return `Rekening gevraagd${pay}`;
}

export function RequestList({ requests, busy, onHandle }: { requests: FloorRequest[]; busy: boolean; onHandle: (id: string) => void }) {
  if (!requests.length) return null;
  return (
    <ul className="space-y-2">
      {requests.map((r) => (
        <li key={r.id} className="flex items-center justify-between gap-3 rounded-2xl bg-destructive p-3 text-destructive-foreground">
          <span className="text-lg font-semibold">{label(r)} · {time(r.created_at)}</span>
          <Button variant="secondary" className="h-12 shrink-0" disabled={busy} onClick={() => onHandle(r.id)}>
            Afgehandeld
          </Button>
        </li>
      ))}
    </ul>
  );
}
