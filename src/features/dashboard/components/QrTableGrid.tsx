import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import type { CardData } from "../qr";

type CardWithId = CardData & { id: string };

type Props = {
  cards: CardWithId[];
  excludedIds: string[];
  busy: boolean;
  onToggle: (id: string, checked: boolean) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  onPreview: (id: string) => void;
  onDownload: (card: CardWithId, kind: "png" | "pdf" | "svg") => void;
};

export function QrTableGrid({
  cards,
  excludedIds,
  busy,
  onToggle,
  onSelectAll,
  onSelectNone,
  onPreview,
  onDownload,
}: Props) {
  const selectedCount = cards.length - excludedIds.filter((id) => cards.some((c) => c.id === id)).length;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-auto">
          <h3 className="text-lg font-bold">Welke tafels wil je downloaden?</h3>
          <p className="text-xs text-muted-foreground">
            {selectedCount} van {cards.length} tafels geselecteerd
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onSelectAll}>
          Alles kiezen
        </Button>
        <Button variant="outline" size="sm" onClick={onSelectNone}>
          Niets kiezen
        </Button>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const checked = !excludedIds.includes(card.id);
          return (
            <li
              key={card.id}
              className={`space-y-2.5 rounded-2xl border p-3 transition-opacity ${
                checked ? "border-border bg-card" : "border-border/60 bg-card/50 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <label className="flex items-center gap-2.5 font-semibold">
                  <Checkbox
                    checked={checked}
                    onCheckedChange={(v) => onToggle(card.id, v === true)}
                    aria-label={`Tafel ${card.tableNumber} meenemen`}
                  />
                  <span>Tafel {card.tableNumber}</span>
                </label>
                <button
                  type="button"
                  className="text-xs text-muted-foreground underline-offset-2 hover:underline"
                  onClick={() => onPreview(card.id)}
                >
                  Bekijk
                </button>
              </div>
              <div className="flex gap-1.5">
                {(["pdf", "png", "svg"] as const).map((kind) => (
                  <Button
                    key={kind}
                    variant="secondary"
                    className="h-9 flex-1 text-xs uppercase"
                    disabled={busy}
                    onClick={() => onDownload(card, kind)}
                  >
                    {kind}
                  </Button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
