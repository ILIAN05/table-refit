import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Mail } from "lucide-react";
import { CONTACT_EMAIL } from "../home-data";
import { Reveal } from "./Reveal";

const STAFF_PORTAL_LINKS = [
  { label: "Personeel aanmelden", redirect: undefined },
  { label: "Zaaloverzicht", redirect: "/staff" as const },
  { label: "Keukenscherm", redirect: "/kitchen" as const },
  { label: "Dashboard", redirect: "/dashboard" as const },
] as const;

export function PlatformAccessSection({ demo }: { demo: boolean }) {
  return (
    <section
      id="toegang"
      className="border-t border-[var(--home-line)] bg-[var(--home-offwhite)] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-5 text-center sm:px-8 lg:px-14">
        <Reveal>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--home-muted)]">
            04 / Ontdek TableRefit
          </p>
          <h2 className="mt-3 text-[clamp(34px,4.5vw,56px)] font-bold leading-[1.05] tracking-[-0.04em] text-[var(--home-ink)]">
            Ervaar het zelf.
          </h2>
          <p className="mx-auto mt-4 max-w-[460px] text-[15.5px] leading-[1.65] text-[var(--home-muted)]">
            Ontdek hoe TableRefit past bij de werking van uw zaak — met een volledige demo van gast
            tot keuken, of een vrijblijvend gesprek.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {demo && (
              <Link
                to="/demo"
                className="home-btn-primary inline-flex h-12 items-center gap-2.5 rounded-[10px] px-6 text-[13.5px] font-semibold"
              >
                Open de volledige demo
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Interesse%20in%20TableRefit`}
              className="home-btn-secondary inline-flex h-12 items-center gap-2.5 rounded-[10px] px-6 text-[13.5px] font-semibold"
            >
              <Mail className="h-4 w-4 text-[var(--home-muted)]" aria-hidden />
              Neem contact op
            </a>
          </div>

          <div className="mx-auto mt-10 max-w-[640px] border-t border-[var(--home-line)] pt-7">
            <p className="text-[12px] font-medium text-[var(--home-muted)]">
              Werkt uw zaak al met TableRefit? Ga rechtstreeks naar het platform:
            </p>
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              {STAFF_PORTAL_LINKS.map((item) =>
                item.redirect ? (
                  <Link
                    key={item.label}
                    to="/login"
                    search={{ redirect: item.redirect }}
                    className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[var(--home-line)] bg-[var(--home-white)] px-3.5 text-[12.5px] font-medium text-[var(--home-ink)] transition-colors hover:border-[var(--home-line-strong)] hover:bg-[var(--home-sage-50)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--home-muted)]" aria-hidden />
                  </Link>
                ) : (
                  <Link
                    key={item.label}
                    to="/login"
                    className="inline-flex h-10 items-center gap-1.5 rounded-[8px] border border-[var(--home-line)] bg-[var(--home-white)] px-3.5 text-[12.5px] font-medium text-[var(--home-ink)] transition-colors hover:border-[var(--home-line-strong)] hover:bg-[var(--home-sage-50)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[var(--home-muted)]" aria-hidden />
                  </Link>
                ),
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
