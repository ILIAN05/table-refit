import { Button } from "@/components/ui/button";
import { posState, type PosPushStatus } from "../status";
import { POS_TEXT } from "../texts";

type Props = {
  order: { status: string; pos_push_status?: PosPushStatus | null; pos_last_error?: string | null };
  busy: boolean;
  onRetry: () => void;
};

/** Automatic POS status of one order in the staff view, with a retry button when it failed. */
export function PosOrderStatus({ order, busy, onRetry }: Props) {
  const state = posState(order);
  if (state === "none" || state === "sent") return null;
  if (state === "sending")
    return <p className="text-sm text-muted-foreground">{POS_TEXT.sending}</p>;
  const failed = state === "failed";
  return (
    <div role="alert" className="space-y-2 rounded-xl border border-warning bg-warning/10 p-3">
      <p className="font-semibold text-warning">{failed ? POS_TEXT.failed : POS_TEXT.retrying}</p>
      {order.pos_last_error && (
        <p className="text-sm text-muted-foreground">{order.pos_last_error}</p>
      )}
      {failed && (
        <p className="text-sm">
          Probeer opnieuw of tik de bestelling zelf in de kassa en duid ze aan als ingeboekt.
        </p>
      )}
      <Button
        variant={failed ? "default" : "secondary"}
        className="h-12 w-full"
        disabled={busy}
        onClick={onRetry}
      >
        {POS_TEXT.retry}
      </Button>
    </div>
  );
}
