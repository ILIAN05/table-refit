import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDashboard, useRestaurant, useTables } from "../hooks";
import { PUBLIC_APP_URL } from "@/lib/app-url";
import { CARD_SIZES, cardSvg, cardsPerPage, guestUrl, type CardData, type CardSize } from "../qr";

const BASE_URL = PUBLIC_APP_URL;

async function run(fn: () => Promise<void>) {
  try { await fn(); } catch { toast.error("Downloaden mislukt. Probeer opnieuw."); }
}

export function QrPage() {
  const { current } = useDashboard();
  const tables = useTables(current.id);
  const restaurant = useRestaurant(current.id);
  const [size, setSize] = useState<CardSize>("medium");
  const name = restaurant.data?.name ?? current.name;

  const cards = useMemo(() => (tables.data ?? []).filter((t) => t.active).flatMap((t): (CardData & { id: string })[] => {
    const url = guestUrl(BASE_URL, t.qr_token);
    return url ? [{ id: t.id, restaurantName: name, tableNumber: t.number, url }] : [];
  }), [tables.data, name]);

  if (!guestUrl(BASE_URL, "x")) {
    return (
      <div role="alert" className="rounded-2xl bg-destructive p-4 text-destructive-foreground">
        <p className="text-xl font-bold">Publiek adres ontbreekt</p>
        <p>QR-codes kunnen pas gedownload worden als het publieke adres van de app ingesteld is. Zo wijzen ze nooit naar een testadres.</p>
      </div>
    );
  }

  const exp = () => import("../qr-export");
  const { perPage } = cardsPerPage(size);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">QR-codes</h2>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">Kaartgrootte:</span>
        {(Object.keys(CARD_SIZES) as CardSize[]).map((s) => (
          <Button key={s} variant={s === size ? "default" : "secondary"} className="h-12" onClick={() => setSize(s)}>
            {CARD_SIZES[s].label} ({cardsPerPage(s).perPage}/A4)
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 rounded-2xl border border-border p-3">
        <span className="w-full font-semibold">Alles downloaden ({cards.length} actieve tafels, {perPage} per A4)</span>
        <Button className="h-12" disabled={!cards.length} onClick={() => run(async () => (await exp()).downloadPdf(cards, size, "qr-codes.pdf"))}>PDF (A4)</Button>
        <Button variant="secondary" className="h-12" disabled={!cards.length} onClick={() => run(async () => (await exp()).downloadZip(cards, size, "png"))}>PNG (zip)</Button>
        <Button variant="secondary" className="h-12" disabled={!cards.length} onClick={() => run(async () => (await exp()).downloadZip(cards, size, "svg"))}>SVG (zip, lasergraveren)</Button>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <li key={card.id} className="space-y-2 rounded-2xl border border-border bg-card p-3">
            <img alt={`QR-code tafel ${card.tableNumber}`} className="mx-auto w-full max-w-64 rounded-xl bg-white"
              src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardSvg(card, size))}`} />
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="h-12 flex-1" onClick={() => run(async () => (await exp()).downloadPng(card, size))}>PNG</Button>
              <Button variant="secondary" className="h-12 flex-1" onClick={() => run(async () => (await exp()).downloadPdf([card], size, `tafel-${card.tableNumber}.pdf`))}>PDF</Button>
              <Button variant="secondary" className="h-12 flex-1" onClick={() => run(async () => (await exp()).downloadSvg(card, size))}>SVG</Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
