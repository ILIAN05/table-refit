import { useCallback, useEffect, useState } from "react";

/**
 * Steps through count states every `ms`. Starts after mount (same first frame on the server and in
 * the browser), can be paused, and rests on `restStep` when the visitor prefers reduced motion.
 */
export function useLoopStep(count: number, ms: number, restStep = count - 1) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setStep(restStep);
      setPaused(true);
    }
  }, [restStep]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") setStep((s) => (s + 1) % count);
    }, ms);
    return () => window.clearInterval(id);
  }, [paused, count, ms]);

  const toggle = useCallback(() => setPaused((p) => !p), []);
  return { step, setStep, paused, toggle };
}
