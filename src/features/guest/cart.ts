import { useCallback, useEffect, useState } from "react";
import type { CartLine, Menu, MenuItem } from "./types";

const storageKey = (token: string) => `tablerefit:cart:${token}`;

export function lineKey(menuItemId: string, optionIds: string[], note: string) {
  return [menuItemId, [...optionIds].sort().join(","), note.trim()].join("|");
}

export function useCart(token: string) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(token));
      setLines(raw ? (JSON.parse(raw) as CartLine[]) : []);
    } catch {
      setLines([]);
    }
    setLoaded(true);
  }, [token]);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(storageKey(token), JSON.stringify(lines));
  }, [lines, loaded, token]);

  const add = useCallback((menuItemId: string, quantity: number, note: string, optionIds: string[]) => {
    const key = lineKey(menuItemId, optionIds, note);
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + quantity } : l));
      return [...prev, { key, menuItemId, quantity, note: note.trim(), optionIds }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) => (quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity } : l))));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  /** Drop lines whose dish is no longer on the menu (they cannot be shown, so the guest could never remove them). */
  const prune = useCallback((isOnMenu: (menuItemId: string) => boolean) => {
    setLines((prev) => (prev.every((l) => isOnMenu(l.menuItemId)) ? prev : prev.filter((l) => isOnMenu(l.menuItemId))));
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
