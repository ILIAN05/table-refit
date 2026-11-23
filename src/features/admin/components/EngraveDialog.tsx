import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { guestUrl } from "@/features/dashboard/qr";
import { PUBLIC_APP_URL } from "@/lib/app-url";
import type { AdminRestaurant } from "../api";
import {
  QR_MM_DEFAULT,
  QR_MM_MAX,
  QR_MM_MIN,
  clampQrMm,
  downloadEngraveZip,
  engraveSvg,
  type EngraveTable,
} from "../engrave";
import { useAdminTables } from "../hooks";
import { adminErrorText } from "../texts";

export function EngraveDialog({
  restaurant,
  onClose,
}: {
  restaurant: AdminRestaurant | null;
  onClose: () => void;
}) {
  const open = restaurant !== null;
  const tables = useAdminTables(restaurant?.id ?? "", open);
  const [qrMm, setQrMm] = useState(String(QR_MM_DEFAULT));
  const [withNumber, setWithNumber] = useState(true);
  const [busy, setBusy] = useState(false);
  const options = { qrMm: clampQrMm(Number(qrMm)), withNumber };

  const items = useMemo(
    () =>
      (tables.data ?? []).flatMap((t): EngraveTable[] => {
        const url = guestUrl(PUBLIC_APP_URL, t.qr_token);
        return url ? [{ tableNumber: t.number, url }] : [];
      }),
    [tables.data],
  );

  const download = async () => {
    if (!restaurant) return;
    setBusy(true);
    try {
      await downloadEngraveZip(restaurant.name, items, options);
    } catch {
      toast.error("Downloaden mislukt. Probeer opnieuw.");
    } finally {
      setBusy(false);
    }
  };

  const preview = items[0];
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Graveerbestanden – {restaurant?.name}</DialogTitle>
          <DialogDescription>
            Eén SVG per actieve tafel, enkel vormen in millimeter. Klaar voor de lasergraveerder.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="qr-mm">Breedte QR-code (mm)</Label>
            <Input
              id="qr-mm"
              type="number"
              inputMode="numeric"
              min={QR_MM_MIN}
              max={QR_MM_MAX}
              className="h-12"
              value={qrMm}
              onChange={(e) => setQrMm(e.target.value)}
              onBlur={() => setQrMm(String(options.qrMm))}
            />
            <p className="text-sm text-muted-foreground">
              Tussen {QR_MM_MIN} en {QR_MM_MAX} mm. Rondom komt automatisch een lege rand die mee in
              het bestand zit.
            </p>
          </div>
          <label className="flex items-center gap-3">
            <Checkbox checked={withNumber} onCheckedChange={(c) => setWithNumber(c === true)} />
            <span>Tafelnummer onder de QR-code graveren</span>
          </label>
          {tables.isPending && <p className="text-muted-foreground">Tafels laden…</p>}
          {tables.isError && <p className="text-destructive">{adminErrorText(tables.error)}</p>}
          {tables.isSuccess && !items.length && (
            <p className="text-muted-foreground">Dit restaurant heeft nog geen actieve tafels.</p>
          )}
          {preview && (
            <img
              alt={`Voorbeeld tafel ${preview.tableNumber}`}
              className="mx-auto w-40 rounded-xl border border-border bg-white p-2"
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(engraveSvg(preview, options))}`}
            />
          )}
          <Button className="h-12 w-full" disabled={busy || !items.length} onClick={download}>
            {busy ? "Bezig…" : `Download ${items.length} SVG's (zip)`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
