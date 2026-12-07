import { Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { isDemoEnabled } from "@/lib/demo";
import { HeroShowcase } from "./components/HeroShowcase";
import { HowItWorks } from "./components/HowItWorks";
import { RoleChoices } from "./components/RoleChoices";

const PILL =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors";

export function HomePage() {
  const demo = isDemoEnabled();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-8 sm:py-6">
        <Link to="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
          Table ReFit
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <a
            href="#hoe-het-werkt"
            className="hidden h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            Hoe het werkt
          </a>
          <a
            href="#voor-wie"
            className="hidden h-11 items-center rounded-full px-4 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:inline-flex"
          >
            Voor wie
          </a>
          <Link
            to="/login"
            className="flex h-11 items-center rounded-full px-3.5 text-sm font-semibold transition-colors hover:bg-secondary sm:h-12 sm:px-5 sm:text-[15px]"
          >
            Aanmelden
          </Link>
          {demo && (
            <Link
              to="/demo"
              className="flex h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground transition-colors hover:bg-primary/90 sm:h-12 sm:px-5 sm:text-[15px]"
            >
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">Demo bekijken</span>
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-8 sm:px-8 sm:pb-24 sm:pt-14">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12">
            <div className="max-w-xl">
              <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.045em] sm:text-6xl lg:text-[68px]">
                Bestellen aan tafel.
                <br />
                Zonder app.
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Eén tafelhouder met zout, peper en een QR-code. Gasten bestellen zelf, de keuken ziet
                het meteen. Afrekenen blijft via uw eigen kassa.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                {demo ? (
                  <Link
                    to="/demo"
                    className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
                  >
                    <span>Demo bekijken</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
                  >
                    <span>Aanmelden</span>
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                )}
                <a
                  href="#hoe-het-werkt"
                  className={`${PILL} bg-secondary text-foreground hover:bg-secondary/80`}
                >
                  Hoe het werkt
                </a>
              </div>

              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-muted-foreground">
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-foreground" aria-hidden />
                  <span>Geen app of account voor gasten</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-foreground" aria-hidden />
                  <span>NL · FR · EN</span>
                </li>
                <li className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-foreground" aria-hidden />
                  <span>Werkt met uw eigen kassa</span>
                </li>
              </ul>
            </div>

            <HeroShowcase demo={demo} />
          </div>
        </section>

        <HowItWorks />
        <RoleChoices demo={demo} />
      </main>

      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-7 text-sm text-muted-foreground sm:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-foreground">Table ReFit</span>
            <span>© {new Date().getFullYear()} · Bestellen aan tafel via QR</span>
          </div>
          <div className="flex items-center gap-5">
            {demo && (
              <Link to="/demo" className="transition-colors hover:text-foreground">
                Demo
              </Link>
            )}
            <Link to="/login" className="transition-colors hover:text-foreground">
              Personeel aanmelden
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
