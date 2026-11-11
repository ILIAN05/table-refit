import { useCallback, useEffect, useRef, useState } from "react";

/** Keep the screen on; re-acquire when the tab becomes visible again. */
export function useWakeLock() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    if (!("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const acquire = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (cancelled) { void lock.release(); return; }
        setActive(true);
        lock.addEventListener("release", () => setActive(false));
      } catch {
        setActive(false);
      }
    };
    void acquire();
    const onVisible = () => { if (document.visibilityState === "visible") void acquire(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      void lock?.release();
    };
  }, []);
  return active;
}

/** Beep via Web Audio. `blocked` = browser needs a tap before sound can play. */
export function useOrderSound(scope: "kitchen" | "staff" = "kitchen") {
  const muteKey = `tablerefit:${scope}:muted`;
  const ctxRef = useRef<AudioContext | null>(null);
  const [blocked, setBlocked] = useState(true);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    setMuted(window.localStorage.getItem(muteKey) === "1");
    if (typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const sync = () => setBlocked(ctx.state !== "running");
    sync();
    ctx.addEventListener("statechange", sync);
    return () => { ctxRef.current = null; void ctx.close(); };
  }, [muteKey]);

  const enable = useCallback(async () => {
    await ctxRef.current?.resume();
    setMuted(false);
    window.localStorage.setItem(muteKey, "0");
  }, [muteKey]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      window.localStorage.setItem(muteKey, m ? "0" : "1");
      return !m;
    });
  }, [muteKey]);

  const play = useCallback(() => {
    navigator.vibrate?.(200);
    const ctx = ctxRef.current;
    if (!ctx || muted || ctx.state !== "running") return;
    [0, 0.25].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.3, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
  }, [muted]);

  return { blocked, muted, enable, toggleMute, play };
}

export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
}
