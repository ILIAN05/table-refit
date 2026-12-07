import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";

export function SiteFooter() {
  const demo = isDemoEnabled();
  return (
    <footer className="border-t border-border bg-background print:hidden">
      <div className="mx-auto max-w-6xl px-6 py-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Link to="/" className="font-semibold text-foreground">
              Table ReFit
            </Link>
            <span>© {new Date().getFullYear()}</span>
            <a
              href="mailto:info@tablerefit.be"
              className="transition-colors hover:text-foreground"
            >
              info@tablerefit.be
            </a>
          </div>
          <nav aria-label="Footer navigatie" className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {demo && (
              <Link to="/demo" className="transition-colors hover:text-foreground">
                Demo
              </Link>
            )}
            <Link to="/login" className="transition-colors hover:text-foreground">
              Personeel aanmelden
            </Link>
            <Link to="/privacy" className="transition-colors hover:text-foreground">
              Privacyverklaring
            </Link>
            <Link to="/voorwaarden" className="transition-colors hover:text-foreground">
              Algemene voorwaarden
            </Link>
          </nav>
        </div>

        <p className="mt-6 max-w-4xl border-t border-border pt-6 text-xs leading-relaxed text-muted-foreground">
          Uw persoonsgegevens worden door Table ReFit (
          <a href="mailto:info@tablerefit.be" className="underline underline-offset-2">
            info@tablerefit.be
          </a>
          ) verwerkt voor klantenbeheer op basis van de contractuele relatie als gevolg van uw
          bestelling, en voor direct marketing (om u onze producten en diensten aan te bieden) op
          basis van ons gerechtvaardigd belang om te ondernemen. Wil u niet dat wij uw gegevens voor
          direct marketing verwerken, of wil u ze inkijken, verbeteren, wissen of overdragen, mail
          ons via{" "}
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
    </footer>
  );
}
