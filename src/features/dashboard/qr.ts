import QRCode from "qrcode";

export const CARD_TEXT = "Scan om te bestellen · Scannez pour commander · Scan to order";

/** Builds the guest URL from the public app address. Returns null when the address is missing or invalid. */
export function guestUrl(baseUrl: string | undefined, token: string): string | null {
  const base = publicBaseUrl(baseUrl);
  return base ? `${base}/t/${encodeURIComponent(token)}` : null;
}

export function publicBaseUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim().replace(/\/+$/, "");
  if (/[\[\]\s]/.test(value)) return null; // placeholder text
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return null;
    if (url.hostname.includes("id-preview--") || url.hostname.includes("lovableproject.com")) return null;
    return value;
  } catch {
    return null;
  }
}

export type CardSize = "small" | "medium" | "large";
export const CARD_SIZES: Record<CardSize, { label: string; w: number; h: number }> = {
  small: { label: "Klein", w: 60, h: 68 },
  medium: { label: "Middel", w: 90, h: 90 },
  large: { label: "Groot", w: 180, h: 130 },
};
export const PAGE = { w: 210, h: 297, margin: 10 };

export function cardsPerPage(size: CardSize) {
  const { w, h } = CARD_SIZES[size];
  const cols = Math.floor((PAGE.w - 2 * PAGE.margin) / w);
  const rows = Math.floor((PAGE.h - 2 * PAGE.margin) / h);
  return { cols, rows, perPage: cols * rows };
}

/** QR module matrix (true = dark). */
export function qrMatrix(text: string, level: "M" | "H" = "M"): boolean[][] {
  const qr = QRCode.create(text, { errorCorrectionLevel: level });
  const n = qr.modules.size;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => !!qr.modules.get(y, x)));
}

export type CardData = { restaurantName: string; tableNumber: number; url: string };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Pure vector SVG card (mm units), suitable for printing and laser engraving. */
export function cardSvg(card: CardData, size: CardSize = "medium"): string {
  const { w, h } = CARD_SIZES[size];
  const matrix = qrMatrix(card.url);
  const qrSize = Math.min(w * 0.7, h - 34);
  const cell = qrSize / matrix.length;
  const x0 = (w - qrSize) / 2;
  const y0 = 16;
  let path = "";
  matrix.forEach((row, y) => row.forEach((dark, x) => {
    if (dark) path += `M${(x0 + x * cell).toFixed(3)} ${(y0 + y * cell).toFixed(3)}h${cell.toFixed(3)}v${cell.toFixed(3)}h-${cell.toFixed(3)}z`;
  }));
  const small = Math.max(2.2, w / 40);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}mm" height="${h}mm" viewBox="0 0 ${w} ${h}">
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="4" fill="none" stroke="#000" stroke-width="0.3"/>
<text x="${w / 2}" y="7" font-family="Helvetica, Arial, sans-serif" font-size="${small * 1.3}" text-anchor="middle">${esc(card.restaurantName)}</text>
<text x="${w / 2}" y="13.5" font-family="Helvetica, Arial, sans-serif" font-size="${small * 2}" font-weight="bold" text-anchor="middle">Tafel ${card.tableNumber}</text>
<path d="${path}" fill="#000"/>
<text x="${w / 2}" y="${y0 + qrSize + 7}" font-family="Helvetica, Arial, sans-serif" font-size="${small}" text-anchor="middle">${esc(CARD_TEXT)}</text>
</svg>`;
}
