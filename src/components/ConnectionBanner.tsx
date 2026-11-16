import { WifiOff } from "lucide-react";

/** Red warning shown while the browser is offline or realtime is not subscribed. */
export function ConnectionBanner({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <div
      role="alert"
      className="flex items-center justify-center gap-2 bg-destructive px-4 py-3 text-center text-sm font-semibold text-destructive-foreground"
    >
      <WifiOff className="h-5 w-5 shrink-0" aria-hidden />
      Geen verbinding – bestellingen worden niet bijgewerkt
    </div>
  );
}
