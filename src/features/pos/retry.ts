/** After this many failed tries the order is marked "failed" and staff must retry by hand. */
export const MAX_ATTEMPTS = 5;

/** Wait after failed attempt 1, 2, 3, 4 (seconds). */
export const RETRY_DELAYS_S = [30, 60, 120, 300] as const;

export const MAX_ERROR_LENGTH = 500;

export type FailureStep = { status: "pending"; nextAttemptAt: Date } | { status: "failed" };

export function stepAfterFailure(attempt: number, now: Date): FailureStep {
  if (attempt >= MAX_ATTEMPTS) return { status: "failed" };
  const delay: number =
    RETRY_DELAYS_S[Math.min(Math.max(0, attempt - 1), RETRY_DELAYS_S.length - 1)]!;
  return { status: "pending", nextAttemptAt: new Date(now.getTime() + delay * 1000) };
}

export function errorText(e: unknown) {
  const msg = e instanceof Error ? e.message : typeof e === "string" ? e : "Onbekende fout";
  return (msg || "Onbekende fout").slice(0, MAX_ERROR_LENGTH);
}

/** Rejects when the POS does not answer in time, so one slow POS never blocks the queue. */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error(`Kassa antwoordde niet binnen ${ms / 1000} s`)),
      ms,
    );
    promise.then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      (e) => {
        clearTimeout(timer);
        reject(e);
      },
    );
  });
}
