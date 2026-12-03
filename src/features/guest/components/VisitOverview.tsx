import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import type { Visit } from "../types";
import { formatPrice, trName, useLang } from "../useGuestLang";
import { StatusBadge } from "./StatusBadge";

export function VisitOverview({ open, onOpenChange, visit }: { open: boolean; onOpenChange: (o: boolean) => void; visit: Visit | undefined }) {
  const { lang, t } = useLang();
  const rounds = visit?.rounds ?? [];
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92vh] overflow-y-auto rounded-t-3xl">
        <SheetHeader className="text-left">
          <SheetTitle className="text-xl leading-snug">{t.overviewTitle}</SheetTitle>
          <SheetDescription>{t.overviewFootnote}</SheetDescription>
        </SheetHeader>
        <div className="space-y-4 px-4 pb-6">
          {rounds.length === 0 && <p className="py-6 text-center text-muted-foreground">{t.overviewEmpty}</p>}
          {rounds.map((r) => (
            <section key={r.order_id} className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-semibold text-card-foreground">
                  {t.round} {r.round_number}
                </h3>
                <StatusBadge round={r} />
              </div>
              <ul className="space-y-1 text-sm">
                {r.items.map((i, idx) => (
                  <li key={idx} className={`flex justify-between gap-2 ${r.status === "cancelled" ? "text-muted-foreground line-through" : "text-card-foreground"}`}>
                    <span>
                      {i.quantity}× {i.name}
                      {i.options.length > 0 && ` (${i.options.map((o) => trName(o, lang)).join(", ")})`}
                      {i.note && <span className="block text-xs italic text-muted-foreground">“{i.note}”</span>}
                    </span>
                    <span className="shrink-0">{formatPrice(i.quantity * Number(i.unit_price), lang)}</span>
                  </li>
                ))}
              </ul>
              {r.status === "cancelled" && r.cancel_reason && (
                <p className="mt-2 text-xs text-muted-foreground">{r.cancel_reason}</p>
              )}
            </section>
          ))}
          {rounds.length > 0 && (
            <div className="flex items-center justify-between pt-2 text-lg font-bold text-foreground">
              <span>{t.total}</span>
              <span>{formatPrice(Number(visit?.total ?? 0), lang)}</span>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
