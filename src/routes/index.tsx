import { createFileRoute, Link } from "@tanstack/react-router";
import { DEMO_TABLE_TOKENS, isDemoEnabled } from "@/lib/demo";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Table ReFit – bestellen aan tafel via QR" },
      { name: "description", content: "Table ReFit: gasten bestellen aan tafel via een QR-code, de keuken ziet het live." },
      { property: "og:title", content: "Table ReFit – bestellen aan tafel via QR" },
      { property: "og:description", content: "Gasten bestellen aan tafel via een QR-code, de keuken ziet het live." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const demo = isDemoEnabled();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 bg-background px-6 py-12">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight text-foreground">Table ReFit</h1>
        <p className="mt-3 text-muted-foreground">Bestellen aan tafel, zonder app.</p>
      </div>

      {demo && (
        <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-card-foreground">Demo – Bistro Devil's breath</h2>
          <p className="mt-1 text-sm text-muted-foreground">Open een tafel zoals een gast die de QR-code scant.</p>
          <div className="mt-4 grid grid-cols-5 gap-2">
            {DEMO_TABLE_TOKENS.map((token, i) => (
              <a
                key={token}
                href={`/t/${token}`}
                className="flex h-14 items-center justify-center rounded-xl bg-primary text-lg font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {i + 1}
              </a>
            ))}
          </div>
          <Link to="/demo" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-secondary font-semibold text-secondary-foreground">
            Bekijk gast + keuken naast elkaar
          </Link>
        </section>
      )}

      <Link to="/login" className="text-sm text-muted-foreground underline underline-offset-4">
        Personeel aanmelden
      </Link>
    </main>
  );
}
