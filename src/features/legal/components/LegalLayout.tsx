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
        <section className="border-b border-border bg-muted/60">
          <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 sm:py-16">
            <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
              <nav
                aria-label="Juridische documenten"
                className="inline-flex rounded-full bg-card p-1 shadow-xs ring-1 ring-border"
              >
                <Link
                  to="/privacy"
                  aria-current={active === "privacy" ? "page" : undefined}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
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
                className="inline-flex h-10 items-center rounded-full bg-card px-4 text-sm font-semibold text-foreground ring-1 ring-border transition-colors hover:bg-secondary"
              >
                Afdrukken
              </button>
            </div>

            <div className="mt-8 max-w-3xl">
              <h1 className="text-4xl font-bold tracking-[-0.04em] sm:text-5xl">{title}</h1>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{lead}</p>
              <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {meta.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl px-6 py-12 sm:px-8 sm:py-16">
          <details className="mb-10 rounded-2xl border border-border bg-muted/40 p-5 lg:hidden print:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-foreground">
              Inhoudsopgave
            </summary>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              {toc.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`} className="transition-colors hover:text-foreground">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <div className="grid gap-12 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-16">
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

            <article className="min-w-0 max-w-3xl space-y-12 text-[15px] leading-relaxed text-muted-foreground">
              {children}
            </article>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
