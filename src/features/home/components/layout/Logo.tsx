import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Four tables seen from above; one of them is ordering. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden
      className={cn("shrink-0", className)}
    >
      <circle cx="6.5" cy="6.5" r="4.5" fill="currentColor" />
      <circle cx="17.5" cy="6.5" r="4.5" fill="var(--brand)" />
      <circle cx="6.5" cy="17.5" r="4.5" fill="currentColor" />
      <circle cx="17.5" cy="17.5" r="4.5" fill="currentColor" />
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
