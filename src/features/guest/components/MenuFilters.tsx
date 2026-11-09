import { useState } from "react";
import { Input } from "@/components/ui/input";
import { ALLERGENS, allergenName } from "../i18n-data";
import { useLang } from "../useGuestLang";

type Props = {
  search: string;
  onSearch: (v: string) => void;
  excluded: string[];
  onExcluded: (v: string[]) => void;
};

export function MenuFilters({ search, onSearch, excluded, onExcluded }: Props) {
  const { lang, t } = useLang();
  const [open, setOpen] = useState(false);

  const toggle = (a: string) =>
    onExcluded(excluded.includes(a) ? excluded.filter((x) => x !== a) : [...excluded, a]);

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder={t.search}
          className="h-12 flex-1 rounded-xl text-base"
        />
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className={`h-12 shrink-0 rounded-xl border px-4 text-sm font-semibold ${
            excluded.length ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-card-foreground"
          }`}
        >
          {t.allergens}
          {excluded.length > 0 && ` (${excluded.length})`}
        </button>
      </div>

      {open && (
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="mb-3 text-sm text-muted-foreground">{t.allergenHint}</p>
          <div className="flex flex-wrap gap-2">
            {ALLERGENS.map((a) => {
              const active = excluded.includes(a);
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => toggle(a)}
                  aria-pressed={active}
                  className={`h-11 rounded-full px-4 text-sm font-medium ${
                    active ? "bg-primary text-primary-foreground line-through" : "bg-secondary text-secondary-foreground"
                  }`}
                >
                  {allergenName(a, lang)}
                </button>
              );
            })}
          </div>
          {excluded.length > 0 && (
            <button type="button" onClick={() => onExcluded([])} className="mt-3 h-10 text-sm text-muted-foreground underline">
              {t.clearFilters}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
