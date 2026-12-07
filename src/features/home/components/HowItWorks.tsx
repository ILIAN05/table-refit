import { Bell, ChefHat, QrCode, UtensilsCrossed } from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Scan de houder",
    text: "Elke tafel heeft een vaste houder met zout, peper en een unieke QR-code. Gasten hoeven niets te installeren.",
  },
  {
    number: "02",
    title: "Bestel in eigen taal",
    text: "De kaart opent meteen in het Nederlands, Frans of Engels, met filter op de 14 EU-allergenen en opmerkingen per gerecht.",
  },
  {
    number: "03",
    title: "Direct in keuken & zaal",
    text: "Nieuwe rondes verschijnen live op het keukenscherm en in het zaaloverzicht. Afrekenen blijft altijd via uw eigen kassa.",
  },
] as const;

const HIGHLIGHTS = [
  {
    icon: UtensilsCrossed,
    title: "14 EU-allergenen",
    text: "Gasten verbergen gerechten met allergenen die ze mijden.",
  },
  {
    icon: ChefHat,
    title: "Live keukentimers",
    text: "Duidelijke statussen per ronde en seintjes bij oplopende wachttijd.",
  },
  {
    icon: Bell,
    title: "Ober of rekening vragen",
    text: "Met één tik op de tafelpagina krijgt uw zaalteam meteen een melding.",
  },
  {
    icon: QrCode,
    title: "Eigen witte kassa (GKS)",
    text: "Geen betalingen of kastickets in de app; alles blijft in uw vertrouwde kassa.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="hoe-het-werkt" className="border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:px-8 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            Zo werkt het
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Van tafelhouder tot keuken
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground sm:text-lg">
            Gemaakt voor Belgische horecazaken: snel voor gasten, overzichtelijk voor het team.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className="flex flex-col rounded-3xl border border-border bg-muted/60 p-7"
            >
              <span className="text-sm font-bold tabular-nums text-muted-foreground">
                {step.number}
              </span>
              <h3 className="mt-4 text-xl font-bold tracking-tight">{step.title}</h3>
              <p className="mt-2.5 text-base leading-relaxed text-muted-foreground">{step.text}</p>
            </article>
          ))}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-border bg-card p-5">
                <Icon className="h-5 w-5 text-foreground" aria-hidden />
                <h3 className="mt-3.5 text-base font-bold">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
