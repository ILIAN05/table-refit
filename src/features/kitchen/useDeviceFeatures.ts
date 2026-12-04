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

function beep(ctx: AudioContext, tones: number[]) {
  tones.forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + offset);
    osc.stop(ctx.currentTime + offset + 0.2);
  });
}

/** Beep via Web Audio. `blocked` = browser needs a tap before sound can play. */
export function useOrderSound(scope: "kitchen" | "staff" | "demo" = "kitchen") {
  const muteKey = `tablerefit:${scope}:muted`;
  const ctxRef = useRef<AudioContext | null>(null);
  const [blocked, setBlocked] = useState(true);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    try {
      setMuted(window.localStorage.getItem(muteKey) === "1");
    } catch {
      setMuted(false);
    }
    if (typeof AudioContext === "undefined") return;
    const ctx = new AudioContext();
    ctxRef.current = ctx;
    const sync = () => setBlocked(ctx.state !== "running");
    sync();
    ctx.addEventListener("statechange", sync);
    return () => { ctxRef.current = null; void ctx.close(); };
  }, [muteKey]);

  const enable = useCallback(async () => {
    const ctx = ctxRef.current;
    if (ctx) {
      await ctx.resume();
      if (ctx.state === "running") beep(ctx, [0]);
    }
    setMuted(false);
    try {
      window.localStorage.setItem(muteKey, "0");
    } catch {
      // ignore restricted storage
    }
  }, [muteKey]);

  const toggleMute = useCallback(() => {
    const next = !muted;
    if (!next) void ctxRef.current?.resume();
    setMuted(next);
    try {
      window.localStorage.setItem(muteKey, next ? "1" : "0");
    } catch {
      // ignore restricted storage
    }
  }, [muteKey, muted]);

  const play = useCallback(() => {
    if (muted) return;
    navigator.vibrate?.(200);
    const ctx = ctxRef.current;
    if (!ctx) return;
    if (ctx.state !== "running") {
      void ctx.resume().then(() => {
        if (ctx.state === "running") beep(ctx, [0, 0.25]);
      }).catch(() => undefined);
      return;
    }
    beep(ctx, [0, 0.25]);
  }, [muted]);

  return { blocked, muted, enable, toggleMute, play };
}

export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void document.documentElement.requestFullscreen?.().catch(() => undefined);
}
