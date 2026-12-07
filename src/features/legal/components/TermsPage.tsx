import { Link } from "@tanstack/react-router";
import { TERMS_ARTICLES, TERMS_TOC } from "../terms-data";
import { LegalLayout } from "./LegalLayout";

const META = [
  "Professionele klanten (B2B)",
  "Belgisch recht · Rechtbanken Oost-Vlaanderen, afdeling Gent",
  "Contact: info@tablerefit.be",
] as const;

export function TermsPage() {
  return (
    <LegalLayout
      active="voorwaarden"
      title="Algemene voorwaarden"
      lead="Deze algemene voorwaarden regelen elke verkoop van Table ReFit-producten aan professionele klanten, in de eerste plaats restaurants."
      meta={META}
      toc={TERMS_TOC}
    >
      {TERMS_ARTICLES.map((article, index) => (
        <section
          key={article.id}
          id={article.id}
          className={`scroll-mt-8 space-y-4 ${index > 0 ? "border-t border-border pt-8 sm:pt-10" : ""}`}
        >
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Artikel {article.number} – {article.title}
          </h2>
          <ol className="space-y-3.5">
            {article.clauses.map((clause) => (
              <li
                key={clause.number}
                className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-2 sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:gap-3"
              >
                <span className="font-semibold tabular-nums text-foreground">{clause.number}</span>
                <span className="min-w-0 break-words">{clause.text}</span>
              </li>
            ))}
          </ol>
          {article.number === 13 && (
            <p className="text-sm">
              Lees alle details en rechten in onze{" "}
              <Link
                to="/privacy"
                className="font-medium text-foreground underline underline-offset-4"
              >
                privacyverklaring
              </Link>
              .
            </p>
          )}
        </section>
      ))}
    </LegalLayout>
  );
}
