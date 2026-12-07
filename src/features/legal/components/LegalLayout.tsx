import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { SiteFooter } from "@/features/home/components/SiteFooter";
import { SiteHeader } from "@/features/home/components/SiteHeader";
import type { TocItem } from "../privacy-data";

type Props = {
  active: "privacy" | "voorwaarden";
  title: string;
  lead: string;
  meta: readonly string[];
  toc: readonly TocItem[];
  children: ReactNode;
};

export function LegalLayout({ active, title, lead, meta, toc, children }: Props) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-y border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
              <nav
                aria-label="Juridische documenten"
                className="grid w-full grid-cols-2 rounded-full bg-card p-1 ring-1 ring-border sm:inline-flex sm:w-auto"
              >
                <Link
                  to="/privacy"
                  aria-current={active === "privacy" ? "page" : undefined}
                  className={`flex items-center justify-center rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                    active === "privacy"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Privacyverklaring
                </Link>
                <Link
                  to="/voorwaarden"
                  aria-current={active === "voorwaarden" ? "page" : undefined}
                  className={`flex items-center justify-center rounded-full px-3 py-2 text-center text-xs font-semibold transition-colors sm:px-4 sm:text-sm ${
                    active === "voorwaarden"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  Algemene voorwaarden
                </Link>
              </nav>

              <button
                type="button"
                onClick={() => window.print()}
                className="hidden h-10 shrink-0 items-center rounded-full bg-card px-4 text-sm font-semibold text-foreground ring-1 ring-border transition-colors hover:bg-secondary sm:inline-flex"
              >
                Afdrukken
              </button>
            </div>

            <div className="mt-7 max-w-3xl sm:mt-9">
              <h1 className="text-3xl font-bold tracking-[-0.035em] sm:text-5xl">{title}</h1>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:mt-4 sm:text-lg">
                {lead}
              </p>
              <ul className="mt-5 flex flex-wrap gap-2 sm:mt-6">
                {meta.map((item) => (
                  <li
                    key={item}
                    className="rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
          <details className="mb-8 rounded-2xl border border-border bg-muted/40 p-4 sm:p-5 lg:hidden print:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-foreground">
              Inhoudsopgave
            </summary>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="block py-0.5 transition-colors hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <div className="grid gap-10 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-12 xl:gap-16">
            <aside className="hidden lg:block print:hidden">
              <nav aria-label="Inhoudsopgave" className="sticky top-10">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  Inhoud
                </p>
                <ul className="mt-4 space-y-2.5 border-l border-border pl-4 text-sm text-muted-foreground">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block leading-snug transition-colors hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>

            <article className="min-w-0 max-w-3xl space-y-10 text-[15px] leading-relaxed text-muted-foreground sm:space-y-12">
              {children}
            </article>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
