import type { ReactNode } from "react";
import type { Lang } from "../types";
import { useLang } from "../useGuestLang";

const LANGS: Lang[] = ["nl", "fr", "en"];

export function FullScreenMessage({
  title,
  text,
  icon,
  onLang,
  children,
}: {
  title: string;
  text: string;
  icon: string;
  onLang?: (l: Lang) => void;
  children?: ReactNode;
}) {
  const { lang } = useLang();
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-8 text-center">
      {onLang && (
        <div
          className="absolute right-5 top-5 flex rounded-full bg-secondary p-1"
          role="group"
          aria-label="Taal / Langue / Language"
        >
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => onLang(l)}
              aria-pressed={lang === l}
              className={`h-9 min-w-10 rounded-full px-2 text-xs font-bold uppercase ${
                lang === l ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="text-6xl" aria-hidden>{icon}</div>
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="max-w-sm text-base text-muted-foreground">{text}</p>
      {children}
    </main>
  );
}
