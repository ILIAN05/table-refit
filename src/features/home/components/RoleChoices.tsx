import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { QrCode, Store, UserRound } from "lucide-react";

const CONTACT_EMAIL = "ilianbuscemi2@gmail.com";
const PILL =
  "inline-flex h-12 items-center justify-center rounded-full px-5 text-[15px] font-semibold transition-colors";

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
    <article className="flex flex-col gap-3 rounded-[28px] bg-card p-8 sm:p-9">
      <span aria-hidden className="[&_svg]:h-6 [&_svg]:w-6">
        {icon}
      </span>
      <h3 className="mt-3 text-[22px] font-bold tracking-tight">{title}</h3>
      <p className="text-[15px] leading-relaxed text-muted-foreground">{text}</p>
      {children && <div className="mt-auto flex flex-wrap gap-2.5 pt-5">{children}</div>}
    </article>
  );
}

export function RoleChoices({ demo }: { demo: boolean }) {
  return (
    <section id="voor-wie" className="border-t border-border bg-muted">
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 sm:py-28">
        <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-5xl">Waar wil je naartoe?</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Choice
            icon={<QrCode />}
            title="Ik zit aan tafel"
            text="Scan de QR-code op de houder op je tafel. Niets installeren, niet aanmelden."
          />
          <Choice
            icon={<UserRound />}
            title="Ik werk in een restaurant"
            text="Open het zaaloverzicht, keukenscherm of dashboard."
          >
            <Link
              to="/login"
              className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
            >
              Aanmelden
            </Link>
          </Choice>
          <Choice
            icon={<Store />}
            title="Ik heb een zaak"
            text="Probeer de demo of neem contact op voor een proefperiode."
          >
            {demo && (
              <Link
                to="/demo"
                className={`${PILL} bg-primary text-primary-foreground hover:bg-primary/90`}
              >
                Demo
              </Link>
            )}
            {/* hidden until CONTACT_EMAIL holds a real address */}
            {/^[^\s[\]@]+@[^\s[\]@]+$/.test(CONTACT_EMAIL) && (
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=Interesse in Table ReFit`}
                className={`${PILL} bg-secondary text-foreground hover:bg-secondary/80`}
              >
                Contact
              </a>
            )}
          </Choice>
        </div>
      </div>
    </section>
  );
}
