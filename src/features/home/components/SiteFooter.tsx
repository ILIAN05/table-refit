import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";

export function SiteFooter() {
  const demo = isDemoEnabled();
  return (
    <footer className="border-t border-border bg-background print:hidden">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-12">
        <div className="flex flex-col gap-4 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link to="/" className="font-semibold text-foreground">
              Table ReFit
            </Link>
            <span>© {new Date().getFullYear()}</span>
            <a
              href="mailto:info@tablerefit.be"
              className="py-1 transition-colors hover:text-foreground"
            >
              info@tablerefit.be
            </a>
          </div>
          <nav
            aria-label="Footer navigatie"
            className="flex flex-wrap items-center gap-x-5 gap-y-1 sm:gap-x-6"
          >
            {demo && (
              <Link to="/demo" className="py-1 transition-colors hover:text-foreground">
                Demo
              </Link>
            )}
            <Link to="/login" className="py-1 transition-colors hover:text-foreground">
              Personeel aanmelden
            </Link>
            <Link to="/privacy" className="py-1 transition-colors hover:text-foreground">
              Privacyverklaring
            </Link>
            <Link to="/voorwaarden" className="py-1 transition-colors hover:text-foreground">
              Algemene voorwaarden
            </Link>
          </nav>
        </div>

        <div className="mt-6 border-t border-border pt-6">
          <p className="max-w-4xl text-xs leading-relaxed text-muted-foreground">
            Uw persoonsgegevens worden door Table ReFit (
            <a href="mailto:info@tablerefit.be" className="underline underline-offset-2">
              info@tablerefit.be
            </a>
            ) verwerkt voor klantenbeheer op basis van de contractuele relatie als gevolg van uw
            bestelling, en voor direct marketing (om u onze producten en diensten aan te bieden) op
            basis van ons gerechtvaardigd belang om te ondernemen. Wil u niet dat wij uw gegevens
            voor direct marketing verwerken, of wil u ze inkijken, verbeteren, wissen of overdragen,
            mail ons via{" "}
            <a href="mailto:info@tablerefit.be" className="underline underline-offset-2">
              info@tablerefit.be
            </a>
            . Klachten kan u ook richten aan de Gegevensbeschermingsautoriteit (Drukpersstraat 35,
            1000 Brussel). Lees het volledige beleid in onze{" "}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-foreground">
              privacyverklaring
            </Link>
            .
          </p>
        </div>
      </div>
    </footer>
  );
}
