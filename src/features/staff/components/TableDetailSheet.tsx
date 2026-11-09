import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CancelDialog } from "@/features/kitchen/components/CancelDialog";
import { useTableDetail, type StaffActions } from "../floor-hooks";
import type { DetailRound } from "../types";
import { RoundCard } from "./RoundCard";
import { RequestList } from "./RequestList";
import { CloseTableDialog } from "./CloseTableDialog";
import { StaffOrderSheet } from "./StaffOrderSheet";

type Props = { restaurantId: string; tableId: string | null; now: number; actions: StaffActions; onClose: () => void };

const euro = (n: number) => `€ ${n.toFixed(2).replace(".", ",")}`;

function visitTotal(rounds: DetailRound[]) {
  return rounds
    .filter((r) => r.status !== "cancelled")
    .flatMap((r) => r.items ?? [])
    .reduce((sum, i) => sum + i.quantity * Number(i.unit_price), 0);
}

export function TableDetailSheet({ restaurantId, tableId, now, actions, onClose }: Props) {
  const detail = useTableDetail(restaurantId, tableId);
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [closing, setClosing] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const d = detail.data;
  const busy = Object.values(actions).some((m) => m.isPending);

  return (
    <Sheet open={!!tableId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full max-w-none space-y-4 overflow-y-auto sm:max-w-xl">
        <SheetHeader>
          <SheetTitle className="text-3xl">Tafel {d?.number ?? ""}</SheetTitle>
          {d?.session && (
            <p className="text-muted-foreground">
              Bezoek sinds {new Date(d.session.opened_at).toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" })}
            </p>
          )}
        </SheetHeader>
        {detail.isLoading && <p className="text-muted-foreground">Laden…</p>}
        {d && (
          <>
            <RequestList requests={d.requests} busy={busy} onHandle={(id) => actions.handle.mutate(id)} />
            {!d.session && <p className="rounded-2xl bg-secondary p-4 text-lg">Deze tafel is vrij.</p>}
            {d.rounds.map((round) => (
              <RoundCard
                key={round.order_id}
                round={round}
                now={now}
                busy={busy}
                onServed={() => actions.served.mutate(round.order_id)}
                onConfirm={() => d.session && actions.confirm.mutate(d.session.id)}
                onReject={() => setRejecting(round.order_id)}
                onPos={(booked) => actions.pos.mutate({ orderId: round.order_id, booked })}
                onRetryPos={() => actions.retryPos.mutate(round.order_id)}
              />
            ))}
            {d.rounds.length > 0 && (
              <div className="rounded-2xl border border-border p-4">
                <p className="text-sm text-muted-foreground">Overzicht van de bestelling – dit is geen kasticket</p>
                <p className="text-xl font-bold">Totaal {euro(visitTotal(d.rounds))}</p>
              </div>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              <Button className="h-14 text-lg" onClick={() => setOrdering(true)}>Bestellen voor gast</Button>
              {d.session && (
                <Button variant="outline" className="h-14 text-lg" onClick={() => setClosing(true)}>Tafel afsluiten</Button>
              )}
            </div>
            <CancelDialog
              tableNumber={rejecting ? d.number : null}
              busy={busy}
              onClose={() => setRejecting(null)}
              onConfirm={(reason) => {
                if (rejecting) actions.reject.mutate({ orderId: rejecting, reason }, { onSuccess: () => setRejecting(null) });
              }}
            />
            <CloseTableDialog
              open={closing}
              tableNumber={d.number}
              rounds={d.rounds}
              busy={busy}
              onClose={() => setClosing(false)}
              onConfirm={(confirmUnbooked) => {
                if (!d.session) return;
                actions.close.mutate({ sessionId: d.session.id, confirmUnbooked }, { onSuccess: () => { setClosing(false); onClose(); } });
              }}
            />
            <StaffOrderSheet
              open={ordering}
              tableNumber={d.number}
              token={d.qr_token}
              busy={busy}
              onClose={() => setOrdering(false)}
              onSubmit={(lines, clientRequestId) => actions.order.mutateAsync({ tableId: d.table_id, lines, clientRequestId })}
            />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
