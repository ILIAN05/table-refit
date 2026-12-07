import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";

export function SiteHeader() {
  const demo = isDemoEnabled();
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8 sm:py-6 print:hidden">
      <Link to="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
        Table ReFit
      </Link>
      <nav className="flex items-center gap-1.5 sm:gap-2">
        <Link
          to="/login"
          className="flex h-11 items-center rounded-full px-3.5 text-sm font-semibold transition-colors hover:bg-secondary sm:h-12 sm:px-5 sm:text-[15px]"
        >
          Aanmelden
        </Link>
        {demo && (
          <Link
            to="/demo"
            className="flex h-11 items-center whitespace-nowrap rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:h-12 sm:px-5 sm:text-[15px]"
          >
            <span className="sm:hidden">Demo</span>
            <span className="hidden sm:inline">Demo bekijken</span>
          </Link>
        )}
      </nav>
    </header>
  );
}
