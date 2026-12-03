import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import type { CartLine, Menu } from "../types";
import { cartTotal, findItem, linePrice } from "../cart";
import { formatPrice, trName, useLang } from "../useGuestLang";
import { QuantityStepper } from "./QuantityStepper";

type Props = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  lines: CartLine[];
  menu: Menu | undefined;
  tableNumber: number;
  maxQty: number;
  onQuantity: (key: string, qty: number) => void;
  onSend: () => void;
  sending: boolean;
  error: string | null;
};

export function CartSheet({ open, onOpenChange, lines, menu, tableNumber, maxQty, onQuantity, onSend, sending, error }: Props) {
  const { lang, t } = useLang();
  const [confirming, setConfirming] = useState(false);
  const total = cartTotal(lines, menu);

  useEffect(() => {
    if (!open) setConfirming(false);
  }, [open]);

  const hasUnavailable =
    !menu ||
    lines.some((l) => {
      const item = findItem(menu, l.menuItemId);
      return !item || !item.orderable;
    });

  const close = (o: boolean) => {
    if (!o) setConfirming(false);
    onOpenChange(o);
  };

  return (
    <Sheet open={open} onOpenChange={close}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="text-2xl">{confirming ? t.confirmTitle : t.cart}</SheetTitle>
          {confirming && (
            <SheetDescription>
              <span className="mb-1 block text-lg font-bold text-foreground">{t.table} {tableNumber}</span>
              {t.confirmText}
            </SheetDescription>
          )}
        </SheetHeader>

        <div className="space-y-4 px-4 pb-6">
          {lines.length === 0 && <p className="py-6 text-center text-muted-foreground">{t.emptyCart}</p>}
          <ul className="divide-y divide-border">
            {lines.map((l) => {
              const item = findItem(menu, l.menuItemId);
              if (!item) return null;
              const opts = item.options.filter((o) => l.optionIds.includes(o.id));
              return (
                <li key={l.key} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">
                      {confirming && `${l.quantity}× `}
                      {trName(item, lang)}
                    </p>
                    {opts.length > 0 && <p className="text-sm text-muted-foreground">{opts.map((o) => trName(o, lang)).join(", ")}</p>}
                    {l.note && <p className="text-sm italic text-muted-foreground">“{l.note}”</p>}
                    {!item.orderable && <p className="text-sm font-semibold text-destructive">{t.soldOut}</p>}
                    <p className="text-sm text-foreground">{formatPrice(linePrice(item, l.optionIds) * l.quantity, lang)}</p>
                  </div>
                  {!confirming && (
                    <QuantityStepper value={l.quantity} min={0} max={maxQty} onChange={(q) => onQuantity(l.key, q)} label={t.quantity} />
                  )}
                </li>
              );
            })}
          </ul>

          {lines.length > 0 && (
            <div className="flex items-center justify-between border-t border-border pt-4 text-lg font-bold text-foreground">
              <span>{t.total}</span>
              <span>{formatPrice(total, lang)}</span>
            </div>
          )}

          {error && <p role="alert" className="rounded-xl bg-destructive/15 p-3 text-sm font-medium text-destructive">{error}</p>}

          {lines.length > 0 && !confirming && (
            <Button className="h-14 w-full rounded-2xl text-lg" disabled={hasUnavailable} onClick={() => setConfirming(true)}>
              {t.confirmTitle}
            </Button>
          )}
          {confirming && (
            <div className="flex gap-3">
              <Button variant="outline" className="h-14 flex-1 rounded-2xl text-base" disabled={sending} onClick={() => setConfirming(false)}>
                {t.back}
              </Button>
              <Button className="h-14 flex-[2] rounded-2xl text-lg" disabled={sending || lines.length === 0 || hasUnavailable} onClick={onSend}>
                {sending ? t.sending : t.send}
              </Button>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
