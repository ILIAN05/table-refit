import { Link } from "@tanstack/react-router";
import { isDemoEnabled } from "@/lib/demo";

const CONTACT_EMAIL = (import.meta.env["VITE_CONTACT_EMAIL"] as string | undefined)?.trim() || null;

const FEATURES = [
  {
    icon: "📱",
    title: "Bestellen zonder app",
    text: "Gasten scannen de QR-code op de tafelcaddy, kiezen in het Nederlands, Frans of Engels en bestellen meteen. Ober roepen en de rekening vragen kan ook.",
  },
  {
    icon: "👨‍🍳",
    title: "Keuken en zaal live",
    text: "Bestellingen verschijnen meteen op het keukenscherm. Obers zien in één oogopslag welke tafel wacht, wat klaar is en wie de rekening vraagt.",
  },
  {
    icon: "📦",
    title: "Menu en voorraad in één dashboard",
    text: "Menu met allergenen en foto's, tafels, QR-codes, personeel en voorraad: alles beheert u zelf. Uitverkochte gerechten verdwijnen automatisch.",
  },
  {
    icon: "🧾",
    title: "Afrekenen via uw eigen kassa",
    text: "De app neemt geen betalingen aan. Elke bestelling gaat naar uw geregistreerde kassa (GKS), dus u blijft volledig in regel.",
  },
];

const STEPS = [
  "Wij maken uw restaurant aan en u krijgt een uitnodiging per mail.",
  "U vult uw menu, tafels en openingsuren in en nodigt uw personeel uit.",
  "U zet de QR-codes op de tafelcaddy's – en uw gasten kunnen bestellen.",
];

export function HomePage() {
  const demo = isDemoEnabled();
  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-5">
        <span className="text-xl font-bold">Table ReFit</span>
        <Link
          to="/login"
          className="flex h-12 items-center rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground"
        >
          Aanmelden
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-16 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">
          Bestellen aan tafel, zonder app.
        </h1>
        <p className="mt-5 text-lg text-muted-foreground">
          Eén tafelcaddy met zout, peper en een QR-code. Uw gasten bestellen zelf, uw keuken ziet
          het meteen en u houdt meer plaats op tafel.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {demo && (
            <Link
              to="/demo"
              className="flex h-14 items-center rounded-2xl bg-primary px-6 text-lg font-semibold text-primary-foreground"
            >
              Bekijk de demo
            </Link>
          )}
          {CONTACT_EMAIL && (
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Interesse in Table ReFit`}
              className="flex h-14 items-center rounded-2xl bg-secondary px-6 text-lg font-semibold text-secondary-foreground"
            >
              Contact opnemen
            </a>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-6 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <article key={f.title} className="rounded-2xl border border-border bg-card p-6">
            <p className="text-3xl" aria-hidden>
              {f.icon}
            </p>
            <h2 className="mt-3 text-xl font-semibold">{f.title}</h2>
            <p className="mt-2 text-muted-foreground">{f.text}</p>
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16">
        <h2 className="text-center text-3xl font-bold">Zo start u</h2>
        <ol className="mt-8 space-y-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-4 rounded-2xl bg-card p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <footer className="border-t border-border px-6 py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Table ReFit ·{" "}
        <Link to="/login" className="underline underline-offset-4">
          Personeel aanmelden
        </Link>
      </footer>
    </main>
  );
}
