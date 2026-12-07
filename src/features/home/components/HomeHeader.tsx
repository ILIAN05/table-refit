import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { BrandMark } from "./BrandMark";

const ANCHOR_LINKS = [
  { href: "#het-systeem", label: "Het systeem" },
  { href: "#hoe-het-werkt", label: "Hoe het werkt" },
  { href: "#simulatie", label: "Live simulatie" },
] as const;

export function HomeHeader({ demo }: { demo: boolean }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--home-line)] bg-white/95 backdrop-blur-xs print:hidden">
      <div className="mx-auto flex h-[70px] max-w-[1280px] items-center justify-between gap-4 px-5 sm:h-[82px] sm:px-8 lg:px-14">
        <Link to="/" className="shrink-0" aria-label="TableRefit startpagina">
          <BrandMark />
        </Link>

        <nav aria-label="Hoofdnavigatie" className="hidden items-center gap-5 md:flex lg:gap-8">
          {ANCHOR_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap text-[13.5px] font-medium text-[var(--home-muted)] transition-colors hover:text-[var(--home-ink)]"
            >
              {item.label}
            </a>
          ))}
          <Link
            to="/login"
            className="whitespace-nowrap text-[13.5px] font-medium text-[var(--home-muted)] transition-colors hover:text-[var(--home-ink)]"
          >
            Aanmelden
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {demo ? (
            <Link
              to="/demo"
              className="home-btn-primary inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[13px] font-semibold sm:h-11 sm:px-5"
            >
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">Bekijk de demo</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </Link>
          ) : (
            <Link
              to="/login"
              className="home-btn-primary inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-[13px] font-semibold sm:h-11 sm:px-5"
            >
              <span>Aanmelden</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="home-mobile-menu"
            aria-label={menuOpen ? "Menu sluiten" : "Menu openen"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--home-line)] text-[var(--home-ink)] transition-colors hover:bg-[var(--home-sage-50)] md:hidden"
          >
            {menuOpen ? (
              <X className="h-4.5 w-4.5" aria-hidden />
            ) : (
              <Menu className="h-4.5 w-4.5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="home-mobile-menu"
          aria-label="Mobiele navigatie"
          className="border-t border-[var(--home-line)] bg-[var(--home-white)] px-5 py-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="flex h-11 items-center rounded-lg px-3 text-[15px] font-medium text-[var(--home-ink)] transition-colors hover:bg-[var(--home-sage-50)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="flex h-11 items-center rounded-lg px-3 text-[15px] font-medium text-[var(--home-ink)] transition-colors hover:bg-[var(--home-sage-50)]"
            >
              Personeel aanmelden
            </Link>
            {demo && (
              <Link
                to="/demo"
                onClick={() => setMenuOpen(false)}
                className="home-btn-primary mt-2 flex h-11 items-center justify-center gap-2 rounded-[10px] px-4 text-sm font-semibold"
              >
                Bekijk de volledige demo
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
