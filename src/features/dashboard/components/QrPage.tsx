import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PUBLIC_APP_URL } from "@/lib/app-url";
import { isValidBrandColor } from "@/lib/brand-color";
import { useDashboard, useRestaurant, useTables } from "../hooks";
import {
  DEFAULT_QR_OPTIONS,
  cardsPerPageForSize,
  guestUrl,
  measureQrScanability,
  renderQrSvg,
  resolveCardDimensions,
  type CardData,
  type QrDesignOptions,
} from "../qr";
import { QrControls } from "./QrControls";
import { QrTableGrid } from "./QrTableGrid";

const BASE_URL = PUBLIC_APP_URL;

export function QrPage() {
  const { current } = useDashboard();
  const tables = useTables(current.id);
  const restaurant = useRestaurant(current.id);
  const [options, setOptions] = useState<QrDesignOptions>(DEFAULT_QR_OPTIONS);
  const [excludedIds, setExcludedIds] = useState<string[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const name = restaurant.data?.name ?? current.name;
  const brandColor = restaurant.data?.brand_color ?? null;

  const cards = useMemo(
    () =>
      (tables.data ?? [])
        .filter((t) => t.active)
        .flatMap((t): (CardData & { id: string })[] => {
          const url = guestUrl(BASE_URL, t.qr_token);
          return url ? [{ id: t.id, restaurantName: name, tableNumber: t.number, url, brandColor }] : [];
        }),
    [tables.data, name, brandColor],
  );

  if (!guestUrl(BASE_URL, "x")) {
    return (
      <div role="alert" className="rounded-2xl bg-destructive p-4 text-destructive-foreground">
        <p className="text-xl font-bold">Publiek adres ontbreekt</p>
        <p>
          QR-codes kunnen pas gedownload worden als het publieke adres van de app ingesteld is. Zo wijzen
          ze nooit naar een testadres.
        </p>
      </div>
    );
  }

  const selectedCards = cards.filter((c) => !excludedIds.includes(c.id));
  const previewCard = cards.find((c) => c.id === previewId) ?? selectedCards[0] ?? cards[0] ?? null;
  const { w, h } = resolveCardDimensions(options);
  const { perPage } = cardsPerPageForSize(w, h, options.showCutMarks ? 5 : 3);
  const scanability = previewCard ? measureQrScanability(previewCard.url, options) : null;
  const previewSvg = previewCard ? renderQrSvg(previewCard, options) : null;

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch {
      toast.error("Downloaden mislukt. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  };
  const exp = () => import("../qr-export");

  const downloadSingle = (card: CardData, kind: "png" | "pdf" | "svg") => {
    if (kind === "png") return run(async () => (await exp()).downloadPng(card, options));
    if (kind === "svg") return run(async () => (await exp()).downloadSvg(card, options));
    return run(async () => (await exp()).downloadPdf([card], options, `tafel-${card.tableNumber}.pdf`));
  };

  const isEngrave = options.style === "engrave";
  const downloadBatch = (kind: "pdf" | "png" | "svg") => {
    if (kind === "pdf") {
      const file = `${isEngrave ? "qr-graveren" : "qr-codes"}-${w}x${h}mm.pdf`;
      return run(async () => (await exp()).downloadPdf(selectedCards, options, file));
    }
    return run(async () => (await exp()).downloadZip(selectedCards, options, kind));
  };

  const scanClass =
    scanability?.status === "too_small"
      ? "bg-destructive/10 text-destructive"
      : scanability?.status === "tight"
        ? "bg-amber-50 text-amber-800"
        : "bg-secondary text-foreground";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold">QR-codes</h2>
        <span className="text-sm text-muted-foreground">
          {w} × {h} mm · {perPage} per A4-vel
        </span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <QrControls
          options={options}
          hasBrandColor={isValidBrandColor(brandColor)}
          onChange={(patch) => setOptions((prev) => ({ ...prev, ...patch }))}
        />

        <div className="space-y-4 lg:sticky lg:top-4 lg:self-start">
          <div className="rounded-3xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">
                Voorbeeld {previewCard ? `· Tafel ${previewCard.tableNumber}` : ""}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                {w} × {h} mm
              </span>
            </div>

            <div className="flex min-h-56 items-center justify-center rounded-2xl bg-secondary/70 p-6">
              {previewSvg ? (
                <img
                  alt={`Voorbeeld QR-code tafel ${previewCard?.tableNumber}`}
                  className="max-h-64 max-w-full rounded-lg shadow-sm"
                  src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg)}`}
                />
              ) : (
                <p className="text-sm text-muted-foreground">Voeg eerst actieve tafels toe.</p>
              )}
            </div>

            {scanability && (
              <div className={`flex items-start gap-2 rounded-2xl p-3 text-xs font-medium ${scanClass}`}>
                {scanability.status === "good" ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <span>{scanability.label}</span>
              </div>
            )}

            <div className="space-y-2">
              <p className="text-sm font-semibold">
                Downloaden ({selectedCards.length} {selectedCards.length === 1 ? "tafel" : "tafels"})
              </p>
              <Button
                className="h-12 w-full"
                disabled={busy || !selectedCards.length}
                onClick={() => downloadBatch(isEngrave ? "svg" : "pdf")}
              >
                <Download className="mr-2 h-4 w-4" />
                {isEngrave ? "Graveer-SVG's (zip)" : `Print-PDF (A4 · ${perPage}/vel)`}
              </Button>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  className="h-11"
                  disabled={busy || !selectedCards.length}
                  onClick={() => downloadBatch("png")}
                >
                  PNG (zip)
                </Button>
                <Button
                  variant="secondary"
                  className="h-11"
                  disabled={busy || !selectedCards.length}
                  onClick={() => downloadBatch(isEngrave ? "pdf" : "svg")}
                >
                  {isEngrave ? "PDF (A4)" : "SVG (zip)"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QrTableGrid
        cards={cards}
        excludedIds={excludedIds}
        busy={busy}
        onToggle={(id, checked) =>
          setExcludedIds((prev) => (checked ? prev.filter((x) => x !== id) : [...prev, id]))
        }
        onSelectAll={() => setExcludedIds([])}
        onSelectNone={() => setExcludedIds(cards.map((c) => c.id))}
        onPreview={setPreviewId}
        onDownload={downloadSingle}
      />
    </div>
  );
}
