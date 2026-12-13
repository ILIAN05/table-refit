import { Bell, Lock, QrCode, UserRound } from "lucide-react";
import { BentoMenuTile } from "./BentoMenuTile";
import { Reveal } from "./Reveal";

const KITCHEN_TICKETS = [
  { table: "Tafel 04", items: "2× Stoofvlees · 1× Duvel", status: "Nieuw", timer: "0:42" },
  { table: "Tafel 08", items: "1× Garnaalkroketten", status: "In bereiding", timer: "6:15" },
  { table: "Tafel 02", items: "2× Huislimonade", status: "Klaar", timer: "8:50" },
] as const;

export function BentoSection() {
  return (
    <section
      id="het-systeem"
      className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-20 lg:px-14 lg:py-24"
    >
      <Reveal>
        <div className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--home-muted)]">
              01 / Het systeem
            </p>
            <h2 className="mt-3 text-[clamp(34px,4.3vw,58px)] font-bold leading-[1.05] tracking-[-0.04em] text-[var(--home-ink)]">
              Alles werkt samen.
              <br />
              Zoals het hoort.
            </h2>
          </div>
          <p className="max-w-[320px] text-[14.5px] leading-[1.68] text-[var(--home-muted)]">
            Geen losse QR-stickers of onnodige complexiteit. Eén samenhangend systeem dat past bij
            de dagelijkse werking van uw zaak.
          </p>
        </div>
      </Reveal>

      <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-[1.24fr_1fr_1fr]">
        <BentoMenuTile />

        {/* Dark contrast kitchen card */}
        <Reveal delayMs={40}>
          <article className="flex h-full min-h-[268px] flex-col justify-between rounded-[14px] border border-[var(--home-charcoal)] bg-[var(--home-charcoal)] p-6 text-white">
            <div>
              <h3 className="text-[22px] font-bold leading-[1.15] tracking-[-0.03em]">
                De keuken blijft mee.
              </h3>
              <p className="mt-2 max-w-[260px] text-[13px] leading-[1.55] text-[#a5aaa2]">
                Bestellingen komen rechtstreeks binnen op het keukenscherm per station, met live
                timers.
              </p>
            </div>

            <ul className="mt-5 space-y-2" aria-label="Voorbeeld keukentickets">
              {KITCHEN_TICKETS.map((ticket) => (
                <li
                  key={ticket.table}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--home-charcoal-line)] bg-[var(--home-charcoal-surface)] px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-semibold text-white">{ticket.table}</p>
                    <p className="truncate text-[10px] text-[#9ea39b]">{ticket.items}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="block text-[10.5px] font-semibold text-[#c2d1b6]">
                      {ticket.status}
                    </span>
                    <span className="text-[9.5px] tabular-nums text-[#8a8f87]">{ticket.timer}</span>
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </Reveal>

        {/* Service notifications card — Sage 50 surface matching attached image.png */}
        <Reveal delayMs={80}>
          <article className="flex h-full min-h-[268px] flex-col justify-between rounded-[14px] border border-[#e6e9e1] bg-[var(--home-sage-50)] p-6">
            <div>
              <h3 className="text-[22px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--home-ink)]">
                Service op het juiste moment.
              </h3>
              <p className="mt-2 max-w-[260px] text-[13px] leading-[1.55] text-[var(--home-muted)]">
                Uw gasten roepen de ober of vragen de rekening aan met één tik. Afrekenen gebeurt
                altijd via uw eigen kassa.
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <div className="flex items-center gap-3.5 rounded-[14px] border border-[#e6e9e2] bg-[var(--home-white)] px-3.5 py-3 shadow-[0_6px_16px_-10px_rgba(22,25,21,0.1)]">
                <span
                  aria-hidden
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--home-sage-200)] text-[var(--home-sage-750)]"
                >
                  <Bell className="h-4.5 w-4.5 stroke-[1.8]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold leading-tight text-[var(--home-ink)]">
                    Tafel 08
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--home-muted)]">Vraagt de rekening</p>
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-[14px] border border-[#e6e9e2] bg-[var(--home-white)] px-3.5 py-3 shadow-[0_6px_16px_-10px_rgba(22,25,21,0.08)]">
                <span
                  aria-hidden
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--home-sage-100)] text-[var(--home-sage-750)]"
                >
                  <UserRound className="h-4.5 w-4.5 stroke-[1.8]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold leading-tight text-[var(--home-ink)]">
                    Tafel 04
                  </p>
                  <p className="mt-0.5 text-[12px] text-[var(--home-muted)]">Roept de bediening</p>
                </div>
              </div>
            </div>
          </article>
        </Reveal>

        {/* Physical holder card — Off-white surface for distinct tonal step */}
        <Reveal delayMs={100}>
          <article className="flex h-full min-h-[248px] flex-col justify-between rounded-[14px] border border-[var(--home-line)] bg-[var(--home-offwhite)] p-6">
            <div>
              <h3 className="text-[22px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--home-ink)]">
                Een houder met een functie.
              </h3>
              <p className="mt-2 max-w-[250px] text-[13px] leading-[1.55] text-[var(--home-muted)]">
                Een compacte peper- en zouthouder met vaste QR-code die natuurlijk op elke tafel
                past.
              </p>
            </div>

            <div className="mt-6 flex items-end justify-between gap-3">
              <div>
                <p className="text-[52px] font-bold leading-none tracking-[-0.06em] text-[var(--home-ink)]">
                  2-in-1
                </p>
                <p className="mt-2 text-[13.5px] font-medium text-[var(--home-muted)]">
                  Fysiek product. Digitale service.
                </p>
              </div>
              <span
                aria-hidden
                className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] border border-[#dce2d6] bg-[var(--home-sage-100)] text-[var(--home-sage-750)]"
              >
                <QrCode className="h-5 w-5 stroke-[1.7]" />
              </span>
            </div>
          </article>
        </Reveal>

        {/* No-app card — Sage 150 subtle tonal variation */}
        <Reveal delayMs={140}>
          <article className="flex h-full min-h-[248px] flex-col justify-between rounded-[14px] border border-[#dfe5d9] bg-[var(--home-sage-150)] p-6">
            <div>
              <h3 className="text-[22px] font-bold leading-[1.15] tracking-[-0.03em] text-[var(--home-ink)]">
                Geen app. Geen gedoe.
              </h3>
              <p className="mt-2 max-w-[250px] text-[13px] leading-[1.55] text-[var(--home-muted)]">
                Uw gasten scannen met hun eigen camera en bestellen meteen via de browser.
              </p>
            </div>

            <div className="mt-5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d6ddd0] bg-[var(--home-white)] px-3 py-1 text-[11px] font-medium text-[var(--home-muted)]">
                <Lock className="h-3 w-3 text-[var(--home-sage-700)]" aria-hidden />
                <span>tablerefit.be/t/tafel-04</span>
              </div>
              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-[48px] font-bold leading-none tracking-[-0.06em] text-[var(--home-ink)]">
                  01
                </span>
                <span className="text-[22px] font-medium text-[var(--home-sage-500)]" aria-hidden>
                  →
                </span>
                <span className="text-[48px] font-bold leading-none tracking-[-0.06em] text-[var(--home-ink)]">
                  02
                </span>
              </div>
              <p className="mt-1.5 text-[13.5px] font-medium text-[var(--home-muted)]">
                Scan. Bestel.
              </p>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
