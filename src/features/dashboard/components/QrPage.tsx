import { useMemo, useState } from "react";
import { toast } from "sonner";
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
import { QrPreviewCard } from "./QrPreviewCard";
import { QrTableGrid } from "./QrTableGrid";

const BASE_URL = PUBLIC_APP_URL;

function formatCm(mm: number) {
  return (mm / 10).toFixed(1).replace(".", ",").replace(",0", "");
}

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
  const isEngrave = options.style === "engrave";
  const sizeBadge =
    isEngrave || options.preset === "custom" ? `${w} × ${h} mm` : `${formatCm(w)} × ${formatCm(h)} cm`;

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

  const downloadBatch = (kind: "pdf" | "png" | "svg") => {
    if (kind === "pdf") {
      const file = `${isEngrave ? "qr-graveren" : "qr-codes"}-${w}x${h}mm.pdf`;
      return run(async () => (await exp()).downloadPdf(selectedCards, options, file));
    }
    return run(async () => (await exp()).downloadZip(selectedCards, options, kind));
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold">QR-codes</h2>
        <p className="text-sm text-muted-foreground">
          Kies waar je de QR-codes op zet en download het printbestand voor al je tafels.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <QrControls
          options={options}
          hasBrandColor={isValidBrandColor(brandColor)}
          scanability={scanability}
          onChange={(patch) => setOptions((prev) => ({ ...prev, ...patch }))}
        />

        <QrPreviewCard
          tableNumber={previewCard?.tableNumber ?? null}
          sizeBadge={sizeBadge}
          previewSvg={previewSvg}
          scanability={scanability}
          isEngrave={isEngrave}
          selectedCount={selectedCards.length}
          perPage={perPage}
          busy={busy}
          onDownload={downloadBatch}
        />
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
