import { createContext, useContext, useEffect, useState } from "react";
import { DICTS, type Dict } from "./i18n";
import type { Lang, Translatable } from "./types";

const STORAGE_KEY = "tablerefit:lang";

export function useLangState() {
  const [lang, setLangState] = useState<Lang>("nl");
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "fr" || saved === "en" || saved === "nl") setLangState(saved);
    } catch {
      // ignore restricted storage
    }
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore restricted storage
    }
  };
  return { lang, setLang };
}

export type LangContextValue = { lang: Lang; t: Dict };
export const LangContext = createContext<LangContextValue>({ lang: "nl", t: DICTS.nl });

export function useLang() {
  return useContext(LangContext);
}

/** Pick the translated field, falling back to Dutch. */
export function tr<T extends object>(obj: T, field: string, lang: Lang): string {
  const rec = obj as Record<string, unknown>;
  const v = lang === "nl" ? null : rec[`${field}_${lang}`];
  return (typeof v === "string" && v.trim() ? v : "") || (rec[field] as string) || "";
}

export function trName(obj: Translatable, lang: Lang) {
  return tr(obj, "name", lang);
}

export function formatPrice(value: number, lang: Lang) {
  const locale = lang === "en" ? "en-BE" : lang === "fr" ? "fr-BE" : "nl-BE";
  return new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" }).format(value);
}
