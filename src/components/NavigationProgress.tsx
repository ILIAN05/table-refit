import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";

/** Thin bar at the top of the screen while a page is loading, so a tap never feels ignored. */
export function NavigationProgress() {
  const loading = useRouterState({ select: (s) => s.status === "pending" });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!loading) {
      setVisible(false);
      return;
    }
    // short delay: instant navigations don't flash the bar
    const timer = window.setTimeout(() => setVisible(true), 80);
    return () => window.clearTimeout(timer);
  }, [loading]);

  if (!visible) return null;
  return (
    <div
      role="progressbar"
      aria-label="Pagina laden"
      className="fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-foreground/10"
    >
      <div className="h-full w-1/3 animate-[nav-progress_1s_ease-in-out_infinite] rounded-full bg-foreground" />
    </div>
  );
}
