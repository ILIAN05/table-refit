export type PosPushStatus = "pending" | "sent" | "failed";

/**
 * none     = not sent automatically (manual POS, or cancelled)
 * sending  = waiting for its first try
 * retrying = a try failed, a new one is scheduled
 * failed   = all tries failed: staff must act
 * sent     = in the POS
 */
export type PosState = "none" | "sending" | "retrying" | "failed" | "sent";

export function posState(o: {
  status: string;
  pos_push_status?: PosPushStatus | null;
  pos_last_error?: string | null;
}): PosState {
  if (o.status === "cancelled" || !o.pos_push_status) return "none";
  if (o.pos_push_status === "sent") return "sent";
  if (o.pos_push_status === "failed") return "failed";
  return o.pos_last_error ? "retrying" : "sending";
}

/** States the staff must see as a warning. */
export function needsPosAttention(state: PosState) {
  return state === "failed" || state === "retrying";
}
