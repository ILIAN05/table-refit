import type { Lang, TableContext } from "../types";
import { useLang } from "../useGuestLang";

const LANGS: Lang[] = ["nl", "fr", "en"];

export function GuestHeader({ context, onLang }: { context: TableContext; onLang: (l: Lang) => void }) {
  const { lang, t } = useLang();
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
      <div className="mx-auto flex max-w-2xl items-center gap-3">
        {context.restaurant.logo_url ? (
          <img src={context.restaurant.logo_url} alt="" className="h-11 w-11 rounded-xl object-cover" />
        ) : (
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            {context.restaurant.name.charAt(0)}
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-base font-semibold text-foreground">{context.restaurant.name}</p>
          <p className="text-sm text-muted-foreground">
            {t.table} {context.table.number}
          </p>
        </div>
        <div className="flex rounded-xl bg-muted p-1" role="group" aria-label="Taal / Langue / Language">
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onLang(l)}
              aria-pressed={lang === l}
              className={`h-10 min-w-10 rounded-lg px-2 text-sm font-semibold uppercase ${
                lang === l ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
