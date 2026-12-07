import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";
import { HeroPhonePreview } from "./components/HeroPhonePreview";
import { HowItWorks } from "./components/HowItWorks";
import { RoleChoices } from "./components/RoleChoices";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";

const PILL =
  "inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full px-6 text-[15px] font-semibold transition-colors";

export function HomePage() {
  const demo = isDemoEnabled();
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:px-8 sm:pb-28 sm:pt-16">
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-14">
            <div>
              <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[54px] xl:text-[62px]">
                <span className="block sm:whitespace-nowrap">Bestellen aan tafel.</span>
                <span className="block">Zonder app.</span>
              </h1>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-muted-foreground sm:text-xl">
                Eén tafelhouder met zout, peper en een QR-code. Gasten bestellen zelf, de keuken
                ziet het meteen. Afrekenen blijft via uw eigen kassa.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                {demo ? (
                  <Link
                    to="/demo"
                    className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
                  >
                    Demo bekijken
                  </Link>
                ) : (
                  <Link
                    to="/login"
                    className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
                  >
                    Aanmelden
                  </Link>
                )}
                <a
                  href="#hoe-het-werkt"
                  className={`${PILL} bg-secondary text-foreground hover:bg-secondary/80`}
                >
                  Hoe het werkt
                </a>
              </div>
            </div>

            <HeroPhonePreview demo={demo} />
          </div>
        </section>

        <HowItWorks />
        <RoleChoices demo={demo} />
      </main>

      <SiteFooter />
    </div>
  );
}
