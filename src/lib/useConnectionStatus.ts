import { useCallback, useEffect, useState } from "react";

/**
 * Tracks whether the browser is online and the realtime channel is subscribed.
 * Pass `reportSubscribed` to the subscribe function; `connected` is true only
 * when the browser is online AND the channel reports SUBSCRIBED.
 */
export function useConnectionStatus() {
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const reportSubscribed = useCallback((value: boolean) => setSubscribed(value), []);

  return { connected: online && subscribed, reportSubscribed };
}
