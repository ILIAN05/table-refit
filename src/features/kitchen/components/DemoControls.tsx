import { Link } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Smartphone, Tablet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DEMO_TABLE_TOKENS } from "@/lib/demo";

type HeaderProps = {
  sessionLoading: boolean;
  signedIn: boolean;
  demoRestaurantId: string | undefined;
  joinPending: boolean;
  onJoin: () => void;
};

export function DemoTopBar({
  sessionLoading,
  signedIn,
  demoRestaurantId,
  joinPending,
  onJoin,
}: HeaderProps) {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex h-11 items-center gap-2 rounded-full bg-secondary px-4 text-sm font-semibold text-secondary-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span>Startpagina</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {!sessionLoading && !signedIn && (
            <Link
              to="/login"
              search={{ redirect: "/demo" }}
              className="inline-flex h-11 items-center rounded-full px-4 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Personeel aanmelden
            </Link>
          )}
          {signedIn && !demoRestaurantId && (
            <Button
              className="h-11 rounded-full px-5 text-sm font-semibold"
              disabled={joinPending}
              onClick={onJoin}
            >
              {joinPending ? "Bezig…" : "Open live personeelskeuken"}
            </Button>
          )}
          {demoRestaurantId && (
            <Link
              to="/kitchen"
              search={{ restaurant: demoRestaurantId }}
              className="inline-flex h-11 items-center gap-1.5 rounded-full bg-secondary px-4 text-sm font-semibold text-secondary-foreground"
            >
              <span>Keuken schermvullend</span>
              <ExternalLink className="h-4 w-4" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export function DemoTableStrip({
  activeToken,
  tableNumber,
  onSelectTable,
}: {
  activeToken: string;
  tableNumber: number;
  onSelectTable: (token: string) => void;
}) {
  return (
    <section
      aria-label="Kies een demotafel"
      className="mx-auto mt-5 flex max-w-3xl flex-col items-center gap-3 rounded-3xl bg-muted p-4 sm:flex-row sm:justify-between sm:px-5"
    >
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start">
        <span className="mr-1 text-sm font-semibold text-muted-foreground">Tafel:</span>
        {DEMO_TABLE_TOKENS.map((token, i) => {
          const selected = token === activeToken;
          return (
            <button
              key={token}
              type="button"
              aria-pressed={selected}
              onClick={() => onSelectTable(token)}
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition-colors ${
                selected
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-foreground hover:bg-secondary"
              }`}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
      <a
        href={`/t/${activeToken}`}
        target="_blank"
        rel="noreferrer"
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-card px-4 text-xs font-semibold text-foreground hover:bg-secondary sm:text-sm"
      >
        <span>Tafel {tableNumber} op eigen gsm</span>
        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
      </a>
    </section>
  );
}

export function DemoMobileSwitcher({
  pane,
  tableNumber,
  activeCount,
  showNewOrderNotice,
  onSelectPane,
}: {
  pane: "guest" | "kitchen";
  tableNumber: number;
  activeCount: number;
  showNewOrderNotice: boolean;
  onSelectPane: (pane: "guest" | "kitchen") => void;
}) {
  return (
    <div className="sticky top-2 z-20 mt-5 space-y-2 lg:hidden">
      <div
        role="tablist"
        aria-label="Wissel tussen gast en keuken"
        className="mx-auto grid max-w-md grid-cols-2 gap-1.5 rounded-full border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur"
      >
        <button
          type="button"
          role="tab"
          aria-selected={pane === "guest"}
          onClick={() => onSelectPane("guest")}
          className={`flex h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold ${
            pane === "guest" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">Gast · tafel {tableNumber}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={pane === "kitchen"}
          onClick={() => onSelectPane("kitchen")}
          className={`flex h-11 items-center justify-center gap-2 rounded-full px-3 text-sm font-bold ${
            pane === "kitchen" ? "bg-primary text-primary-foreground" : "text-muted-foreground"
          }`}
        >
          <Tablet className="h-4 w-4 shrink-0" aria-hidden />
          <span>Keuken</span>
          {activeCount > 0 && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                pane === "kitchen"
                  ? "bg-primary-foreground/20 text-primary-foreground"
                  : "bg-primary text-primary-foreground"
              }`}
            >
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {showNewOrderNotice && pane === "guest" && (
        <button
          type="button"
          onClick={() => onSelectPane("kitchen")}
          className="mx-auto flex h-11 w-full max-w-md items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md"
        >
          Nieuwe bon ontvangen in de keuken → Bekijk keukenscherm
        </button>
      )}
    </div>
  );
}
