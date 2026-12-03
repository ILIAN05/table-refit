import { useCallback, useEffect, useState } from "react";
import type { CartLine, Menu, MenuItem } from "./types";

const storageKey = (token: string) => `tablerefit:cart:${token}`;

export function lineKey(menuItemId: string, optionIds: string[], note: string) {
  return [menuItemId, [...optionIds].sort().join(","), note.trim()].join("|");
}

export function useCart(token: string) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loadedToken, setLoadedToken] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(token));
      const parsed: unknown = raw ? JSON.parse(raw) : [];
      setLines(Array.isArray(parsed) ? (parsed as CartLine[]) : []);
    } catch {
      setLines([]);
    }
    setLoadedToken(token);
  }, [token]);

  useEffect(() => {
    if (loadedToken !== token) return;
    try {
      window.localStorage.setItem(storageKey(token), JSON.stringify(lines));
    } catch {
      // ignore storage quota / private-mode restrictions
    }
  }, [lines, loadedToken, token]);

  const add = useCallback(
    (menuItemId: string, quantity: number, note: string, optionIds: string[], maxQty?: number) => {
      const key = lineKey(menuItemId, optionIds, note);
      setLines((prev) => {
        const existing = prev.find((l) => l.key === key);
        const cap = (q: number) => (maxQty && maxQty > 0 ? Math.min(q, maxQty) : q);
        if (existing) {
          return prev.map((l) => (l.key === key ? { ...l, quantity: cap(l.quantity + quantity) } : l));
        }
        return [...prev, { key, menuItemId, quantity: cap(quantity), note: note.trim(), optionIds }];
      });
    },
    [],
  );

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) => (quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity } : l))));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  /** Drop lines whose dish left the menu and strip archived/removed options from remaining lines. */
  const prune = useCallback((validOptionIds: (menuItemId: string) => Set<string> | null) => {
    setLines((prev) => {
      let changed = false;
      const next: CartLine[] = [];
      for (const l of prev) {
        const allowed = validOptionIds(l.menuItemId);
        if (!allowed) {
          changed = true;
          continue;
        }
        const opts = l.optionIds.filter((id) => allowed.has(id));
        if (opts.length !== l.optionIds.length) {
          changed = true;
          next.push({ ...l, optionIds: opts, key: lineKey(l.menuItemId, opts, l.note) });
        } else {
          next.push(l);
        }
      }
      return changed ? next : prev;
    });
  }, []);

  return { lines, add, setQuantity, clear, prune };
}

export function findItem(menu: Menu | undefined, id: string): MenuItem | undefined {
  for (const c of menu?.categories ?? []) {
    const item = c.items.find((i) => i.id === id);
    if (item) return item;
  }
  return undefined;
}

export function linePrice(item: MenuItem, optionIds: string[]) {
  const delta = item.options.filter((o) => optionIds.includes(o.id)).reduce((s, o) => s + Number(o.price_delta), 0);
  return Number(item.price) + delta;
}

export function cartTotal(lines: CartLine[], menu: Menu | undefined) {
  return lines.reduce((sum, l) => {
    const item = findItem(menu, l.menuItemId);
    return item ? sum + linePrice(item, l.optionIds) * l.quantity : sum;
  }, 0);
}
