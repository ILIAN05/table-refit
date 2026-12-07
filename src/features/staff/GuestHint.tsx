import { QrCode } from "lucide-react";

/** Reassures guests who end up on the login page: they never need an account. */
export function GuestHint() {
  return (
    <div className="mt-10 flex items-start gap-3 rounded-3xl bg-muted p-5">
      <QrCode className="mt-0.5 h-6 w-6 shrink-0" aria-hidden />
      <div>
        <p className="font-bold">Zit je aan tafel?</p>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Je hoeft niet aan te melden. Scan de QR-code op de houder op je tafel.
        </p>
      </div>
    </div>
  );
}
