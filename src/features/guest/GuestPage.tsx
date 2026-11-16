import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { applyBrandColor } from "@/lib/brand-color";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { GuestError } from "./api";
import { cartTotal, findItem, useCart } from "./cart";
import { useMenu, usePlaceOrder, useTableContext, useVisit } from "./hooks";
import { DICTS } from "./i18n";
import { errorText } from "./i18n-data";
import { filterMenu } from "./menu-filter";
import type { MenuItem } from "./types";
import { LangContext, formatPrice, useLangState } from "./useGuestLang";
import { FullScreenMessage } from "./components/FullScreenMessage";
import { GuestHeader } from "./components/GuestHeader";
import { MenuFilters } from "./components/MenuFilters";
import { MenuList } from "./components/MenuList";
import { ItemSheet } from "./components/ItemSheet";
import { CartSheet } from "./components/CartSheet";
import { RoundsStatus } from "./components/RoundsStatus";
import { VisitOverview } from "./components/VisitOverview";
import { ServiceButtons } from "./components/ServiceButtons";

export function GuestPage({ token }: { token: string }) {
  const { lang, setLang } = useLangState();
  const t = DICTS[lang];
  const context = useTableContext(token);
  const valid = context.isSuccess;
  const menu = useMenu(token, valid);
  const visit = useVisit(token, valid);
  const cart = useCart(token);
  const order = usePlaceOrder(token);

  const [search, setSearch] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const [picked, setPicked] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const requestId = useRef<string | null>(null);

  const categories = useMemo(
    () => (menu.data ? filterMenu(menu.data, search, excluded, lang) : []),
    [menu.data, search, excluded, lang],
  );

  const brandColor = context.data?.restaurant.brand_color;
  useEffect(() => applyBrandColor(brandColor), [brandColor]);

  // a dish that left the menu since it was put in the cart (also a cart left over from an earlier visit)
  const menuData = menu.data;
  const { lines: cartLines, prune } = cart;
  useEffect(() => {
    if (!menuData || !cartLines.some((l) => !findItem(menuData, l.menuItemId))) return;
    prune((id) => !!findItem(menuData, id));
    toast.info(t.removedFromCart);
  }, [menuData, cartLines, prune, t]);

  const ctxValue = useMemo(() => ({ lang, t }), [lang, t]);
  const wrap = (node: ReactNode) => (
    <LangContext.Provider value={ctxValue}>
      {node}
      <Toaster position="top-center" />
    </LangContext.Provider>
  );

  if (context.isPending) return wrap(<FullScreenMessage icon="⏳" title={t.loading} text="" />);
  if (context.isError) {
    const code = context.error instanceof GuestError ? context.error.code : null;
    if (code === "RESTAURANT_SUSPENDED") return wrap(<FullScreenMessage icon="🍽️" title={t.suspendedTitle} text={t.suspendedText} />);
    return wrap(
      code === "INVALID_TOKEN" ? (
        <FullScreenMessage icon="🚫" title={t.invalidTitle} text={t.invalidText} />
      ) : (
        <FullScreenMessage icon="⚠️" title={t.loadError} text="">
          <button type="button" onClick={() => context.refetch()} className="h-12 rounded-xl bg-primary px-6 font-semibold text-primary-foreground">
            {t.retry}
          </button>
        </FullScreenMessage>
      ),
    );
  }

  const ctx = context.data;
  if (!ctx.accepting_orders) {
    const paused = ctx.reason === "paused";
    return wrap(
      <FullScreenMessage icon={paused ? "⏸️" : "🌙"} title={paused ? t.pausedTitle : t.closedTitle} text={paused ? t.pausedText : t.closedText}>
        <div className="mt-4 w-full max-w-sm space-y-3 text-left">
          <RoundsStatus visit={visit.data} onOpenOverview={() => setOverviewOpen(true)} />
          <ServiceButtons token={token} />
        </div>
        <VisitOverview open={overviewOpen} onOpenChange={setOverviewOpen} visit={visit.data} />
      </FullScreenMessage>,
    );
  }

  const itemCount = cart.lines.reduce((s, l) => s + l.quantity, 0);

  const send = () => {
    setOrderError(null);
    requestId.current ??= crypto.randomUUID();
    order.mutate(
      { lines: cart.lines, clientRequestId: requestId.current },
      {
        onSuccess: () => {
          requestId.current = null;
          cart.clear();
          setCartOpen(false);
          toast.success(t.orderSent);
        },
        onError: (err) => {
          // keep the same id after a network failure so a retry can't create a second order
          if (err instanceof GuestError && err.code !== "UNKNOWN") requestId.current = null;
          const code = err instanceof GuestError ? err.code : "UNKNOWN";
          setOrderError(errorText(code, err instanceof GuestError ? err.detail : null, lang));
        },
      },
    );
  };

  return wrap(
    <div className="min-h-screen bg-background pb-48">
      <GuestHeader context={ctx} onLang={setLang} />
      <main className="mx-auto max-w-2xl space-y-6 px-5 py-2">
        <RoundsStatus visit={visit.data} onOpenOverview={() => setOverviewOpen(true)} />
        <MenuFilters search={search} onSearch={setSearch} excluded={excluded} onExcluded={setExcluded} />
        {menu.isPending ? <p className="py-10 text-center text-muted-foreground">{t.loading}</p> : <MenuList categories={categories} canOrder onPick={setPicked} />}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
        <div className="mx-auto max-w-2xl space-y-3">
          <ServiceButtons token={token} />
          {itemCount > 0 && (
            <button type="button" onClick={() => { setOrderError(null); setCartOpen(true); }}
              className="flex h-14 w-full items-center justify-between rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground">
              <span>{t.viewCart} ({itemCount})</span>
              <span>{formatPrice(cartTotal(cart.lines, menu.data), lang)}</span>
            </button>
          )}
        </div>
      </div>

      <ItemSheet item={picked} maxQty={ctx.restaurant.max_qty_per_line} onClose={() => setPicked(null)}
        onAdd={(item, qty, note, opts) => { cart.add(item.id, qty, note, opts); setPicked(null); }} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} lines={cart.lines} menu={menu.data}
        tableNumber={ctx.table.number}
        maxQty={ctx.restaurant.max_qty_per_line} onQuantity={cart.setQuantity} onSend={send} sending={order.isPending} error={orderError} />
      <VisitOverview open={overviewOpen} onOpenChange={setOverviewOpen} visit={visit.data} />
    </div>,
  );
}
