import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Three QR finder squares and a filled circle in a 2x2 grid. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <rect
        x="2.15"
        y="2.15"
        width="7.7"
        height="7.7"
        rx="1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect x="4.45" y="4.45" width="3.1" height="3.1" rx="0.6" fill="currentColor" />

      <rect
        x="14.15"
        y="2.15"
        width="7.7"
        height="7.7"
        rx="1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect x="16.45" y="4.45" width="3.1" height="3.1" rx="0.6" fill="currentColor" />

      <rect
        x="2.15"
        y="14.15"
        width="7.7"
        height="7.7"
        rx="1.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect x="4.45" y="16.45" width="3.1" height="3.1" rx="0.6" fill="currentColor" />

      <circle cx="18" cy="18" r="4.75" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, onClick }: { className?: string; onClick?: () => void }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Table ReFit, naar de startpagina"
      className={cn("site-focus inline-flex items-center gap-2.5 rounded-md", className)}
    >
      <LogoMark />
      <span className="font-display text-[21px] font-semibold tracking-[-0.03em] [font-stretch:96%]">
        Table ReFit
      </span>
    </Link>
  );
}
