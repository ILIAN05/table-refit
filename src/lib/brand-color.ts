/** Helpers for a restaurant's own accent colour ("huiskleur"), stored as #rrggbb. */

const HEX = /^#[0-9a-fA-F]{6}$/;

export function isValidBrandColor(value: string | null | undefined): value is string {
  return typeof value === "string" && HEX.test(value);
}

/** WCAG relative luminance (0 = black, 1 = white). */
export function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

const LIGHT_TEXT = "#fbf8f8";
const DARK_TEXT = "#141010";

/** Text colour that stays readable on top of the brand colour. */
export function readableTextColor(hex: string): string {
  return contrastRatio(hex, LIGHT_TEXT) >= contrastRatio(hex, DARK_TEXT) ? LIGHT_TEXT : DARK_TEXT;
}

const WHITE_BG = "#ffffff";

/** The app background is white: a very light brand colour makes borderless buttons disappear. */
export function isTooLightForBackground(hex: string): boolean {
  return contrastRatio(hex, WHITE_BG) < 1.6;
}

/** Legacy dark-background contrast check (kept exported for existing tests). */
export function isTooDarkForBackground(hex: string): boolean {
  return contrastRatio(hex, DARK_TEXT) < 1.6;
}

/**
 * Applies the colour to the whole page (also to sheets and dialogs, which render outside the page)
 * and returns a function that restores the default theme.
 */
export function applyBrandColor(hex: string | null | undefined): () => void {
  if (typeof document === "undefined" || !isValidBrandColor(hex)) return () => {};
  const root = document.documentElement.style;
  root.setProperty("--primary", hex);
  root.setProperty("--primary-foreground", readableTextColor(hex));
  return () => {
    root.removeProperty("--primary");
    root.removeProperty("--primary-foreground");
  };
}
