import { Plus } from "lucide-react";
import type { MenuCategory, MenuItem } from "../types";
import { allergenName } from "../i18n-data";
import { formatPrice, tr, trName, useLang } from "../useGuestLang";

export function MenuList({ categories, canOrder, onPick }: { categories: MenuCategory[]; canOrder: boolean; onPick: (item: MenuItem) => void }) {
  const { t } = useLang();
  if (categories.length === 0) return <p className="py-10 text-center text-muted-foreground">{t.noResults}</p>;
  return (
    <div className="space-y-8">
      {categories.map((c) => (
        <CategorySection key={c.id} category={c} canOrder={canOrder} onPick={onPick} />
      ))}
    </div>
  );
}

function CategorySection({ category, canOrder, onPick }: { category: MenuCategory; canOrder: boolean; onPick: (item: MenuItem) => void }) {
  const { lang } = useLang();
  return (
    <section>
      <h2 className="mb-1 text-[22px] font-bold text-foreground">{trName(category, lang)}</h2>
      <ul className="divide-y divide-border">
        {category.items.map((i) => (
          <li key={i.id}>
            <MenuItemCard item={i} canOrder={canOrder} onPick={onPick} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function MenuItemCard({ item, canOrder, onPick }: { item: MenuItem; canOrder: boolean; onPick: (item: MenuItem) => void }) {
  const { lang, t } = useLang();
  const disabled = !item.orderable || !canOrder;
  const description = tr(item, "description", lang);
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(item)}
      className={`flex w-full items-start gap-4 py-4 text-left transition-colors ${
        item.orderable ? "active:bg-muted" : "opacity-45"
      } disabled:cursor-not-allowed`}
    >
      {item.image_url && <img src={item.image_url} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" loading="lazy" />}
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p className="text-base font-semibold text-foreground">{trName(item, lang)}</p>
        </div>
        {description && <p className="mt-1 text-sm leading-snug text-muted-foreground">{description}</p>}
        <p className="mt-1.5 text-[15px] font-semibold text-foreground">{formatPrice(Number(item.price), lang)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {!item.orderable && (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-foreground">{t.soldOut}</span>
          )}
          {item.allergens.map((a) => (
            <span key={a} className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              {allergenName(a, lang)}
            </span>
          ))}
        </div>
        <p className="mt-1.5 text-xs italic text-muted-foreground">{t.allergyNote}</p>
      </div>
      {!disabled && (
        <span className="flex h-11 w-11 shrink-0 items-center justify-center self-center rounded-full bg-secondary text-foreground" aria-label={t.add}>
          <Plus className="h-5 w-5" aria-hidden />
        </span>
      )}
    </button>
  );
}
