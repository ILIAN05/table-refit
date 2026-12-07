import type { ReactNode } from "react";
import { SiteFooter } from "./SiteFooter";
import { SiteHeader } from "./SiteHeader";

/** Shell of every public page: fixed header, the page, the dark footer with the closing action. */
export function SiteLayout({
  children,
  showClose = true,
}: {
  children: ReactNode;
  showClose?: boolean;
}) {
  return (
    <div className="site flex min-h-screen flex-col">
      <SiteHeader />
      <main id="inhoud" tabIndex={-1} className="flex-1 pt-[var(--nav)] outline-none">
        {children}
      </main>
      <SiteFooter showClose={showClose} />
    </div>
  );
}
