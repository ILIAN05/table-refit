import QRCode from "qrcode";
import { isValidBrandColor, readableTextColor } from "@/lib/brand-color";
import {
  DEFAULT_QR_OPTIONS,
  LANG_LINES,
  PAGE,
  QR_PRESETS,
  cardsPerPageForSize,
  computeCardLayout,
  f,
  qrModulesPath,
  resolveCardDimensions,
  scanabilityReport,
  vectorLabelPath,
  type QrDesignOptions,
  type QrErrorLevel,
  type ScanabilityReport,
} from "./qr-vector";

export {
  DEFAULT_QR_OPTIONS,
  LANG_LINES,
  PAGE,
  QR_PRESETS,
  cardsPerPageForSize,
  computeCardLayout,
  resolveCardDimensions,
  scanabilityReport,
  type QrDesignOptions,
  type QrErrorLevel,
  type QrLang,
  type QrPreset,
  type QrStyle,
  type ScanabilityReport,
} from "./qr-vector";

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
  small: { label: QR_PRESETS.small.label, w: QR_PRESETS.small.w, h: QR_PRESETS.small.h },
  medium: { label: QR_PRESETS.medium.label, w: QR_PRESETS.medium.w, h: QR_PRESETS.medium.h },
  large: { label: QR_PRESETS.large.label, w: QR_PRESETS.large.w, h: QR_PRESETS.large.h },
};

export function cardsPerPage(size: CardSize) {
  const { w, h } = CARD_SIZES[size];
  return cardsPerPageForSize(w, h, 0);
}

/** QR module matrix (true = dark). */
export function qrMatrix(text: string, level: QrErrorLevel = "M"): boolean[][] {
  const qr = QRCode.create(text, { errorCorrectionLevel: level });
  const n = qr.modules.size;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n }, (_, x) => !!qr.modules.get(y, x)));
}

export type CardData = {
  restaurantName: string;
  tableNumber: number;
  url: string;
  brandColor?: string | null | undefined;
};

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const FONT = "Inter, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";

export function measureQrScanability(url: string, options: QrDesignOptions): ScanabilityReport {
  const matrix = qrMatrix(url, options.errorLevel);
  const layout = computeCardLayout(options, matrix.length);
  return scanabilityReport(layout.qrMm, matrix.length);
}

/** Renders any configured QR card or pure-vector laser-engraving SVG (in mm). */
export function renderQrSvg(card: CardData, options: QrDesignOptions): string {
  const matrix = qrMatrix(card.url, options.errorLevel);
  const layout = computeCardLayout(options, matrix.length);
  const { w, h, qrX, qrY, qrMm, qrBoxX, qrBoxY, qrBoxSize, isTiny } = layout;
  const cell = qrMm / matrix.length;
  const isMicro = Math.min(w, h) <= 32;

  if (options.style === "engrave") {
    let path = qrModulesPath(matrix, qrX, qrY, cell, false);
    if (options.showTableNumber) {
      const labelH = Math.max(2.6, Math.min(5.5, layout.footerH * 0.62));
      const labelY = qrBoxY + qrBoxSize + (layout.footerH - labelH) * 0.45;
      const text = isMicro ? `T${card.tableNumber}` : `${card.tableNumber}`;
      path += vectorLabelPath(text, w / 2, labelY, labelH);
    }
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}mm" height="${f(h)}mm" viewBox="0 0 ${f(w)} ${f(h)}">
<path d="${path}" fill="#000"/>
</svg>`;
  }

  const dark = options.style === "dark";
  const compact = options.style === "compact";
  const accent =
    options.useBrandColor && isValidBrandColor(card.brandColor) ? card.brandColor : null;
  const bg = dark ? "#111111" : "#ffffff";
  const border = dark ? "#262626" : "#d4d4d4";
  const fg = dark ? "#ffffff" : "#111111";
  const muted = dark ? "#b5b5b5" : "#525252";
  const radius = isMicro ? 2 : isTiny ? 3 : 4.5;
  const pad = isMicro ? 1.2 : isTiny ? 2 : Math.max(3.5, Math.min(7, w * 0.055));

  const qrPath = qrModulesPath(matrix, qrX, qrY, cell, options.rounded && !isMicro);
  const visibleLangs = isMicro ? [] : isTiny ? options.langs.slice(0, 1) : options.langs;
  const parts: string[] = [
    `<rect x="0.2" y="0.2" width="${f(w - 0.4)}" height="${f(h - 0.4)}" rx="${f(radius)}" fill="${bg}" stroke="${border}" stroke-width="0.35"/>`,
  ];

  if (accent && !compact) {
    const barW = Math.min(w * 0.45, 28);
    parts.push(
      `<rect x="${f((w - barW) / 2)}" y="${f(pad * 0.55)}" width="${f(barW)}" height="${f(isTiny ? 0.9 : 1.3)}" rx="0.6" fill="${accent}"/>`,
    );
  }

  if (compact) {
    if (options.showRestaurantName && !isMicro) {
      const nameSize = Math.max(2.1, Math.min(3.4, w * 0.075));
      parts.push(
        `<text x="${f(w / 2)}" y="${f(pad + nameSize)}" font-family="${FONT}" font-size="${f(nameSize)}" font-weight="600" letter-spacing="0.06em" fill="${muted}" text-anchor="middle">${esc(card.restaurantName.toUpperCase())}</text>`,
      );
    }
    parts.push(`<path d="${qrPath}" fill="#111111"/>`);

    let cursorY = qrBoxY + qrBoxSize;
    if (options.showTableNumber) {
      const numSize = isMicro ? Math.max(3.0, h * 0.115) : Math.max(3.6, Math.min(6.2, h * 0.11));
      const label = w <= 24 ? `T${card.tableNumber}` : `Tafel ${card.tableNumber}`;
      cursorY += numSize * 0.95;
      parts.push(
        `<text x="${f(w / 2)}" y="${f(cursorY)}" font-family="${FONT}" font-size="${f(numSize)}" font-weight="800" fill="${accent ?? "#111111"}" text-anchor="middle">${esc(label)}</text>`,
      );
    }
    if (visibleLangs.length > 0) {
      const lineSize = Math.max(2.0, Math.min(2.8, w * 0.06));
      visibleLangs.forEach((lang) => {
        cursorY += lineSize * 1.45;
        parts.push(
          `<text x="${f(w / 2)}" y="${f(cursorY)}" font-family="${FONT}" font-size="${f(lineSize)}" fill="${muted}" text-anchor="middle">${esc(LANG_LINES[lang])}</text>`,
        );
      });
    }
  } else {
    let topY = pad + (accent ? (isTiny ? 1.8 : 2.8) : 0.4);
    if (options.showRestaurantName && !isMicro) {
      const nameSize = Math.max(2.3, Math.min(4.2, w * 0.048));
      topY += nameSize;
      parts.push(
        `<text x="${f(w / 2)}" y="${f(topY)}" font-family="${FONT}" font-size="${f(nameSize)}" font-weight="600" letter-spacing="0.08em" fill="${muted}" text-anchor="middle">${esc(card.restaurantName.toUpperCase())}</text>`,
      );
      topY += isTiny ? 1.2 : 2.2;
    }
    if (options.showTableNumber) {
      const pillH = Math.max(4.6, Math.min(9.5, h * 0.092));
      const pillFont = pillH * 0.56;
      const label = `Tafel ${card.tableNumber}`;
      const pillW = Math.min(w - pad * 2, Math.max(pillH * 2.4, label.length * pillFont * 0.62 + pillH));
      const pillBg = accent ?? (dark ? "#ffffff" : "#111111");
      const pillFg = accent ? readableTextColor(accent) : dark ? "#111111" : "#ffffff";
      parts.push(
        `<rect x="${f((w - pillW) / 2)}" y="${f(topY)}" width="${f(pillW)}" height="${f(pillH)}" rx="${f(pillH / 2)}" fill="${pillBg}"/>`,
      );
      parts.push(
        `<text x="${f(w / 2)}" y="${f(topY + pillH * 0.69)}" font-family="${FONT}" font-size="${f(pillFont)}" font-weight="700" fill="${pillFg}" text-anchor="middle">${esc(label)}</text>`,
      );
    }

    if (dark) {
      parts.push(
        `<rect x="${f(qrBoxX)}" y="${f(qrBoxY)}" width="${f(qrBoxSize)}" height="${f(qrBoxSize)}" rx="${f(isTiny ? 2 : 3.2)}" fill="#ffffff"/>`,
      );
    }
    parts.push(`<path d="${qrPath}" fill="#111111"/>`);

    if (visibleLangs.length > 0) {
      const lineSize = Math.max(2.1, Math.min(3.4, w * 0.036));
      const lineStep = lineSize * 1.42;
      const blockH = visibleLangs.length * lineStep;
      const footerTop = qrBoxY + qrBoxSize + Math.max(1.2, (h - pad - (qrBoxY + qrBoxSize) - blockH) / 2);
      visibleLangs.forEach((lang, idx) => {
        const y = footerTop + lineSize + idx * lineStep;
        parts.push(
          `<text x="${f(w / 2)}" y="${f(y)}" font-family="${FONT}" font-size="${f(lineSize)}" font-weight="${idx === 0 ? "600" : "400"}" fill="${idx === 0 ? fg : muted}" text-anchor="middle">${esc(LANG_LINES[lang])}</text>`,
        );
      });
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${f(w)}mm" height="${f(h)}mm" viewBox="0 0 ${f(w)} ${f(h)}">
${parts.join("\n")}
</svg>`;
}

/** Backwards-compatible helper: renders a standard 3-language white card in small/medium/large. */
export function cardSvg(card: CardData, size: CardSize = "medium"): string {
  return renderQrSvg(card, {
    ...DEFAULT_QR_OPTIONS,
    preset: size,
    style: "minimal",
    rounded: true,
    langs: ["nl", "fr", "en"],
  });
}
