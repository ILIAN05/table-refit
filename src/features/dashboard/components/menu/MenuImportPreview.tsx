import { Checkbox } from "@/components/ui/checkbox";
import { formatPrice } from "../../menu-logic";
import type { ImportCategoryDraft } from "../../menu-import";

type Props = {
  categories: ImportCategoryDraft[];
  onToggleItem: (catKey: string, itemKey: string, selected: boolean) => void;
  onToggleCategory: (catKey: string, selected: boolean) => void;
};

export function MenuImportPreview({ categories, onToggleItem, onToggleCategory }: Props) {
  return (
    <div className="space-y-4">
      {categories.map((cat) => {
        const selectable = cat.items.filter((i) => i.errors.length === 0);
        const allSelected = selectable.length > 0 && selectable.every((i) => i.selected);
        return (
          <section key={cat.key} className="rounded-2xl border border-border bg-card p-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Checkbox
                checked={allSelected}
                disabled={selectable.length === 0 || cat.errors.length > 0}
                onCheckedChange={(v) => onToggleCategory(cat.key, v === true)}
                aria-label={`Alles in ${cat.draft.name} selecteren`}
              />
              <h3 className="font-bold text-base">{cat.draft.name || "(Zonder naam)"}</h3>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium">
                {cat.draft.station === "bar" ? "Bar" : "Keuken"}
              </span>
              <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                {cat.existingCategoryId ? "Bestaande categorie" : "Nieuwe categorie"}
              </span>
            </div>

            {cat.errors.length > 0 && (
              <p className="text-sm text-destructive">{cat.errors.join(" ")}</p>
            )}

            <ul className="divide-y divide-border">
              {cat.items.map((item) => {
                const disabled = item.errors.length > 0 || cat.errors.length > 0;
                return (
                  <li key={item.key} className="flex items-start gap-3 py-2.5">
                    <Checkbox
                      className="mt-1"
                      checked={item.selected && !disabled}
                      disabled={disabled}
                      onCheckedChange={(v) => onToggleItem(cat.key, item.key, v === true)}
                      aria-label={item.draft.name}
                    />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-medium truncate">{item.draft.name || "(Zonder naam)"}</span>
                        <span className="shrink-0 font-semibold">€ {formatPrice(item.draft.price)}</span>
                      </div>
                      {item.draft.description && (
                        <p className="text-xs text-muted-foreground line-clamp-2">{item.draft.description}</p>
                      )}
                      <div className="flex flex-wrap gap-1.5 pt-0.5 text-xs text-muted-foreground">
                        {item.draft.allergens.length > 0 && (
                          <span>{item.draft.allergens.length} allergenen</span>
                        )}
                        {item.options.length > 0 && <span>· {item.options.length} opties</span>}
                        {(item.draft.name_fr || item.draft.name_en) && <span>· FR/EN</span>}
                      </div>
                      {item.errors.length > 0 && (
                        <p className="text-xs font-medium text-destructive">{item.errors.join(" ")}</p>
                      )}
                      {item.warnings.length > 0 && item.errors.length === 0 && (
                        <p className="text-xs font-medium text-amber-700">{item.warnings.join(" ")}</p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
