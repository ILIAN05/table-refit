import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { QrCode, Store, UserRound } from "lucide-react";
import { isDemoEnabled } from "@/lib/demo";

const CONTACT_EMAIL = "ilianbuscemi2@gmail.com";
const PILL = "flex h-12 items-center rounded-full px-5 text-[15px] font-semibold";

function Choice({
  icon,
  title,
  text,
  children,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col gap-3 rounded-3xl bg-card p-8">
      <span aria-hidden className="[&_svg]:h-7 [&_svg]:w-7">
        {icon}
      </span>
      <h3 className="mt-2 text-[22px] font-bold">{title}</h3>
      <p className="text-base leading-relaxed text-muted-foreground">{text}</p>
      {children && <div className="mt-auto flex flex-wrap gap-2 pt-2">{children}</div>}
    </article>
  );
}

export function HomePage() {
  const demo = isDemoEnabled();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-5 sm:gap-4 sm:px-8 sm:py-6">
        <Link to="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
          Table ReFit
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/login"
            className="flex h-11 items-center rounded-full px-3.5 text-sm font-semibold sm:h-12 sm:px-5 sm:text-[15px]"
          >
            Aanmelden
          </Link>
          {demo && (
            <Link
              to="/demo"
              className="flex h-11 items-center rounded-full bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground sm:h-12 sm:px-5 sm:text-[15px]"
            >
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">Demo bekijken</span>
            </Link>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-16 pt-10 sm:px-8 sm:pt-16">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-bold leading-none tracking-[-0.045em] sm:text-7xl">
              Bestellen aan tafel.
              <br />
              Zonder app.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              Eén tafelcaddy met zout, peper en een QR-code. Gasten bestellen zelf, de keuken ziet
              het meteen. Afrekenen blijft via uw eigen kassa.
            </p>
          </div>
        </section>

        <section className="bg-muted">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8">
            <h2 className="text-3xl font-bold sm:text-4xl">Waar wil je naartoe?</h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <Choice
                icon={<QrCode />}
                title="Ik zit aan tafel"
                text="Scan de QR-code op de caddy op je tafel. Niets installeren, niet aanmelden."
              />
              <Choice
                icon={<UserRound />}
                title="Ik werk in een restaurant"
                text="Zaaloverzicht, keukenscherm of dashboard."
              >
                <Link to="/login" className={`${PILL} bg-primary text-primary-foreground`}>
                  Aanmelden
                </Link>
              </Choice>
              <Choice
                icon={<Store />}
                title="Ik heb een zaak"
                text="Probeer de demo of neem contact op voor een proefperiode."
              >
                {demo && (
                  <Link to="/demo" className={`${PILL} bg-primary text-primary-foreground`}>
                    Demo
                  </Link>
                )}
                {/* hidden until CONTACT_EMAIL holds a real address */}
                {/^[^\s[\]@]+@[^\s[\]@]+$/.test(CONTACT_EMAIL) && (
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=Interesse in Table ReFit`}
                    className={`${PILL} bg-secondary`}
                  >
                    Contact
                  </a>
                )}
              </Choice>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4 px-6 py-7 text-sm text-muted-foreground sm:px-8">
          <span>© {new Date().getFullYear()} Table ReFit</span>
          <Link to="/login" className="hover:text-foreground">
            Personeel aanmelden
          </Link>
        </div>
      </footer>
    </div>
  );
}
