import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { MAIN_ACTION, NAV } from "../../site-config";
import { SiteButton, type SitePath } from "../ui/primitives";
import { Logo } from "./Logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  // close the menu when the page changes, and keep the page behind it still
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 h-[var(--nav)] border-b border-site-line bg-background">
      <div className="site-wrap relative flex h-full items-center gap-6">
        <a
          href="#inhoud"
          className="absolute h-px w-px overflow-hidden [clip-path:inset(50%)] focus:left-0 focus:top-3 focus:z-50 focus:h-auto focus:w-auto focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background focus:[clip-path:none]"
        >
          Naar de inhoud
        </a>
        <Logo />

        <nav aria-label="Hoofdmenu" className="ml-6 hidden flex-1 items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to as SitePath}
              className="site-link site-focus whitespace-nowrap rounded-sm py-1 text-[15px] font-medium"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-5">
          <Link
            to="/login"
            className="site-link site-focus hidden rounded-sm py-1 text-[15px] font-medium lg:inline"
          >
            Aanmelden
          </Link>
          <SiteButton to={MAIN_ACTION.to} className="hidden sm:inline-flex">
            {MAIN_ACTION.label}
          </SiteButton>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="site-menu"
            className="site-btn site-btn--secondary h-12 w-12 !px-0 lg:hidden"
          >
            <span className="sr-only">{open ? "Menu sluiten" : "Menu openen"}</span>
            <MenuIcon open={open} />
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="site-menu"
          aria-label="Menu"
          className="fixed inset-x-0 bottom-0 top-[var(--nav)] z-40 overflow-y-auto bg-background lg:hidden"
        >
          <ul className="site-wrap flex flex-col py-4">
            {[
              { label: "Home", to: "/" },
              ...NAV,
              { label: "Aanmelden voor personeel", to: "/login" },
            ].map((item) => (
              <li key={item.to} className="border-b border-site-line">
                <Link
                  to={item.to as SitePath}
                  onClick={() => setOpen(false)}
                  className="flex min-h-14 items-center font-display text-2xl font-medium tracking-[-0.02em]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="site-wrap pb-10 pt-4">
            <SiteButton to={MAIN_ACTION.to} arrow className="w-full">
              {MAIN_ACTION.label}
            </SiteButton>
          </div>
        </nav>
      )}
    </header>
  );
}

function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" width="20" height="20">
      {open ? (
        <path
          d="M4.5 4.5l11 11M15.5 4.5l-11 11"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M3 6.5h14M3 13.5h14"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
