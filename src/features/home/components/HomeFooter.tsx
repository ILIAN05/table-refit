import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL } from "../home-data";
import { BrandMark } from "./BrandMark";

export function HomeFooter({ demo }: { demo: boolean }) {
  return (
    <footer className="border-t border-[var(--home-line)] bg-[var(--home-white)] print:hidden">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-10 lg:px-14">
        <div className="flex flex-col gap-4 text-[13px] text-[var(--home-muted)] sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link to="/" aria-label="TableRefit startpagina">
              <BrandMark size="sm" />
            </Link>
            <span>© {new Date().getFullYear()} TableRefit</span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="py-1 transition-colors hover:text-[var(--home-ink)]"
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          <nav
            aria-label="Footer navigatie"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 sm:gap-x-6"
          >
            {demo && (
              <Link to="/demo" className="py-1 transition-colors hover:text-[var(--home-ink)]">
                Demo
              </Link>
            )}
            <Link to="/login" className="py-1 transition-colors hover:text-[var(--home-ink)]">
              Personeel aanmelden
            </Link>
            <Link to="/privacy" className="py-1 transition-colors hover:text-[var(--home-ink)]">
              Privacyverklaring
            </Link>
            <Link to="/voorwaarden" className="py-1 transition-colors hover:text-[var(--home-ink)]">
              Algemene voorwaarden
            </Link>
          </nav>
        </div>

        <div className="mt-6 border-t border-[var(--home-line)] pt-5">
          <p className="max-w-4xl text-[11.5px] leading-relaxed text-[var(--home-muted)]">
            Uw persoonsgegevens worden door Table ReFit (
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">
              {CONTACT_EMAIL}
            </a>
            ) verwerkt voor klantenbeheer op basis van de contractuele relatie als gevolg van uw
            bestelling, en voor direct marketing (om u onze producten en diensten aan te bieden) op
            basis van ons gerechtvaardigd belang om te ondernemen. Wil u niet dat wij uw gegevens
            voor direct marketing verwerken, of wil u ze inkijken, verbeteren, wissen of overdragen,
            mail ons via{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-2">
              {CONTACT_EMAIL}
            </a>
            . Klachten kan u ook richten aan de Gegevensbeschermingsautoriteit (Drukpersstraat 35,
            1000 Brussel). Lees het volledige beleid in onze{" "}
            <Link
              to="/privacy"
              className="underline underline-offset-2 hover:text-[var(--home-ink)]"
            >
              privacyverklaring
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
