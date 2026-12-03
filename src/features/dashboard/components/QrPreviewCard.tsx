import { AlertTriangle, CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ScanabilityReport } from "../qr";

type Props = {
  tableNumber: number | null;
  sizeBadge: string;
  previewSvg: string | null;
  scanability: ScanabilityReport | null;
  isEngrave: boolean;
  selectedCount: number;
  perPage: number;
  busy: boolean;
  onDownload: (kind: "pdf" | "png" | "svg") => void;
};

export function QrPreviewCard({
  tableNumber,
  sizeBadge,
  previewSvg,
  scanability,
  isEngrave,
  selectedCount,
  perPage,
  busy,
  onDownload,
}: Props) {
  const scanMessage =
    scanability?.status === "too_small"
      ? "Te klein om vlot te scannen — kies een groter formaat."
      : scanability?.status === "tight"
        ? "Vrij klein — print eerst 1 voorbeeld en test met je gsm."
        : "Goed scanbaar op dit formaat.";

  const scanClass =
    scanability?.status === "too_small"
      ? "bg-destructive/10 text-destructive"
      : scanability?.status === "tight"
        ? "bg-amber-50 text-amber-800"
        : "bg-secondary text-foreground";

  return (
    <div className="lg:sticky lg:top-4 lg:self-start">
      <div className="space-y-4 rounded-3xl border border-border bg-card p-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold">
            Voorbeeld {tableNumber !== null ? `· Tafel ${tableNumber}` : ""}
          </span>
          <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">{sizeBadge}</span>
        </div>

        <div className="flex min-h-56 items-center justify-center rounded-2xl bg-secondary/70 p-6">
          {previewSvg ? (
            <img
              alt={`Voorbeeld QR-code tafel ${tableNumber ?? ""}`}
              className="max-h-64 max-w-full rounded-lg shadow-sm"
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(previewSvg)}`}
            />
          ) : (
            <p className="text-sm text-muted-foreground">Voeg eerst actieve tafels toe.</p>
          )}
        </div>

        {scanability && (
          <div className={`flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-xs font-medium ${scanClass}`}>
            {scanability.status === "good" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{scanMessage}</span>
          </div>
        )}

        <div className="space-y-2.5">
          <Button
            className="h-12 w-full text-sm"
            disabled={busy || selectedCount === 0}
            onClick={() => onDownload(isEngrave ? "svg" : "pdf")}
          >
            <Download className="mr-2 h-4 w-4" />
            {isEngrave
              ? `Download voor laser (${selectedCount} tafels)`
              : `Download PDF om te printen (${selectedCount} tafels)`}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            {isEngrave
              ? "Eén SVG per tafel op exacte mm-maat voor lasersoftware."
              : `Print op A4 op ware grootte (100%) · ${perPage} per blad.`}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="secondary"
              className="h-10 text-xs"
              disabled={busy || selectedCount === 0}
              onClick={() => onDownload("png")}
            >
              Losse foto&apos;s (PNG)
            </Button>
            <Button
              variant="secondary"
              className="h-10 text-xs"
              disabled={busy || selectedCount === 0}
              onClick={() => onDownload(isEngrave ? "pdf" : "svg")}
            >
              {isEngrave ? "Print-PDF (A4)" : "Drukker / laser (SVG)"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
