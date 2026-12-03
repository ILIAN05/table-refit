export type QrPreset = "holder_mini" | "holder" | "small" | "medium" | "large" | "custom";
export type QrStyle = "minimal" | "dark" | "compact" | "engrave";
export type QrErrorLevel = "L" | "M" | "Q" | "H";
export type QrLang = "nl" | "fr" | "en";

export type QrDesignOptions = {
  preset: QrPreset;
  customW: number;
  customH: number;
  style: QrStyle;
  rounded: boolean;
  errorLevel: QrErrorLevel;
  useBrandColor: boolean;
  showRestaurantName: boolean;
  showTableNumber: boolean;
  langs: QrLang[];
  showCutMarks: boolean;
};

export const QR_PRESETS: Record<
  Exclude<QrPreset, "custom">,
  { label: string; hint: string; w: number; h: number }
> = {
  holder_mini: { label: "Houder mini", hint: "25 × 30 mm · zout/peper", w: 25, h: 30 },
  holder: { label: "Houder", hint: "35 × 45 mm · zout/peper", w: 35, h: 45 },
  small: { label: "Klein", hint: "60 × 68 mm · sticker/kaart", w: 60, h: 68 },
  medium: { label: "Middel", hint: "90 × 90 mm · tafelkaart", w: 90, h: 90 },
  large: { label: "Groot", hint: "180 × 130 mm · standaard", w: 180, h: 130 },
};

export const LANG_LINES: Record<QrLang, string> = {
  nl: "Scan om te bestellen",
  fr: "Scannez pour commander",
  en: "Scan to order",
};

export const DEFAULT_QR_OPTIONS: QrDesignOptions = {
  preset: "holder",
  customW: 30,
  customH: 38,
  style: "compact",
  rounded: false,
  errorLevel: "M",
  useBrandColor: false,
  showRestaurantName: true,
  showTableNumber: true,
  langs: ["nl"],
  showCutMarks: true,
};

export const PAGE = { w: 210, h: 297, margin: 10 };

export const f = (n: number) => Number(n.toFixed(3)).toString();

export function clampMm(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function resolveCardDimensions(options: Pick<QrDesignOptions, "preset" | "customW" | "customH">) {
  if (options.preset === "custom") {
    return {
      w: clampMm(options.customW, 18, 190, 30),
      h: clampMm(options.customH, 18, 260, 38),
    };
  }
  const p = QR_PRESETS[options.preset];
  return { w: p.w, h: p.h };
}

export function cardsPerPageForSize(w: number, h: number, gapMm = 0) {
  const usableW = PAGE.w - 2 * PAGE.margin;
  const usableH = PAGE.h - 2 * PAGE.margin;
  const cols = Math.max(1, Math.floor((usableW + gapMm) / (w + gapMm)));
  const rows = Math.max(1, Math.floor((usableH + gapMm) / (h + gapMm)));
  return { cols, rows, perPage: cols * rows };
}

export type ScanabilityStatus = "good" | "tight" | "too_small";
export type ScanabilityReport = {
  qrMm: number;
  moduleCount: number;
  moduleMm: number;
  status: ScanabilityStatus;
  label: string;
};

export function scanabilityReport(qrMm: number, moduleCount: number): ScanabilityReport {
  const moduleMm = moduleCount > 0 ? qrMm / moduleCount : 0;
  const mmText = moduleMm.toFixed(2).replace(".", ",");
  const qrText = qrMm.toFixed(1).replace(".", ",");
  if (moduleMm >= 0.65) {
    return {
      qrMm,
      moduleCount,
      moduleMm,
      status: "good",
      label: `Goed scanbaar (${mmText} mm/blokje · QR ${qrText} mm)`,
    };
  }
  if (moduleMm >= 0.45) {
    return {
      qrMm,
      moduleCount,
      moduleMm,
      status: "tight",
      label: `Krap voor graveren (${mmText} mm/blokje · QR ${qrText} mm) — test eerst op proefstuk of kies herstel L/M`,
    };
  }
  return {
    qrMm,
    moduleCount,
    moduleMm,
    status: "too_small",
    label: `Te klein (${mmText} mm/blokje · QR ${qrText} mm) — vergroot het formaat of verberg extra tekst`,
  };
}

function isFinderCell(x: number, y: number, n: number): boolean {
  const topLeft = x < 7 && y < 7;
  const topRight = x >= n - 7 && y < 7;
  const bottomLeft = x < 7 && y >= n - 7;
  return topLeft || topRight || bottomLeft;
}

function roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
  const rad = Math.min(r, w / 2, h / 2);
  return (
    `M${f(x + rad)} ${f(y)}` +
    `h${f(w - 2 * rad)}` +
    `a${f(rad)} ${f(rad)} 0 0 1 ${f(rad)} ${f(rad)}` +
    `v${f(h - 2 * rad)}` +
    `a${f(rad)} ${f(rad)} 0 0 1 ${f(-rad)} ${f(rad)}` +
    `h${f(-(w - 2 * rad))}` +
    `a${f(rad)} ${f(rad)} 0 0 1 ${f(-rad)} ${f(-rad)}` +
    `v${f(-(h - 2 * rad))}` +
    `a${f(rad)} ${f(rad)} 0 0 1 ${f(rad)} ${f(-rad)}z`
  );
}

/**
 * Builds a single SVG path for all dark QR modules.
 * - Square mode merges horizontal runs (ideal for laser engraving and tiny prints).
 * - Rounded mode keeps crisp merged finder patterns and rounds individual data modules.
 */
export function qrModulesPath(
  matrix: boolean[][],
  x0: number,
  y0: number,
  cell: number,
  rounded: boolean,
): string {
  const n = matrix.length;
  let d = "";

  if (!rounded) {
    matrix.forEach((row, y) => {
      let x = 0;
      while (x < row.length) {
        if (!row[x]) {
          x++;
          continue;
        }
        const start = x;
        while (x < row.length && row[x]) x++;
        d += `M${f(x0 + start * cell)} ${f(y0 + y * cell)}h${f((x - start) * cell)}v${f(cell)}h${f(-(x - start) * cell)}z`;
      }
    });
    return d;
  }

  // Merge finder patterns horizontally so scanners always see crisp eyes
  matrix.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x] || !isFinderCell(x, y, n)) {
        x++;
        continue;
      }
      const start = x;
      while (x < row.length && row[x] && isFinderCell(x, y, n)) x++;
      d += `M${f(x0 + start * cell)} ${f(y0 + y * cell)}h${f((x - start) * cell)}v${f(cell)}h${f(-(x - start) * cell)}z`;
    }
  });

  // Rounded data modules (high fill ratio so small sizes remain scannable)
  const inset = cell * 0.04;
  const size = cell - inset * 2;
  const r = size * 0.28;
  matrix.forEach((row, y) => {
    row.forEach((dark, x) => {
      if (!dark || isFinderCell(x, y, n)) return;
      d += roundedRectPath(x0 + x * cell + inset, y0 + y * cell + inset, size, size, r);
    });
  });
  return d;
}

/**
 * Crisp geometric sans-serif vector glyphs (pure filled rectangles, normalized to width 0.62 × height 1.0).
 * Used for pure-vector laser engraving so laser software never needs fonts and digits stay sleek at 3–5 mm.
 */
type Bar = [x: number, y: number, w: number, h: number];
const T = 0.16; // stroke thickness ratio
const W = 0.62; // glyph width ratio

const GLYPH_BARS: Record<string, Bar[]> = {
  "0": [
    [0, 0, W, T],
    [0, 1 - T, W, T],
    [0, 0, T, 1],
    [W - T, 0, T, 1],
  ],
  "1": [
    [W * 0.42, 0, T, 1],
    [W * 0.14, 0, W * 0.34, T],
    [W * 0.12, 1 - T, W * 0.76, T],
  ],
  "2": [
    [0, 0, W, T],
    [W - T, 0, T, 0.5 + T / 2],
    [0, 0.5 - T / 2, W, T],
    [0, 0.5 - T / 2, T, 0.5 + T / 2],
    [0, 1 - T, W, T],
  ],
  "3": [
    [0, 0, W, T],
    [0.08, 0.5 - T / 2, W - 0.08, T],
    [0, 1 - T, W, T],
    [W - T, 0, T, 1],
  ],
  "4": [
    [0, 0, T, 0.56],
    [0, 0.56 - T, W, T],
    [W - T, 0, T, 1],
  ],
  "5": [
    [0, 0, W, T],
    [0, 0, T, 0.5 + T / 2],
    [0, 0.5 - T / 2, W, T],
    [W - T, 0.5 - T / 2, T, 0.5 + T / 2],
    [0, 1 - T, W, T],
  ],
  "6": [
    [0, 0, W, T],
    [0, 0, T, 1],
    [0, 0.5 - T / 2, W, T],
    [W - T, 0.5 - T / 2, T, 0.5 + T / 2],
    [0, 1 - T, W, T],
  ],
  "7": [
    [0, 0, W, T],
    [W - T, 0, T, 1],
  ],
  "8": [
    [0, 0, W, T],
    [0, 0.5 - T / 2, W, T],
    [0, 1 - T, W, T],
    [0, 0, T, 1],
    [W - T, 0, T, 1],
  ],
  "9": [
    [0, 0, W, T],
    [0, 0, T, 0.5 + T / 2],
    [0, 0.5 - T / 2, W, T],
    [W - T, 0, T, 1],
    [0, 1 - T, W, T],
  ],
  T: [
    [0, 0, W, T],
    [(W - T) / 2, 0, T, 1],
  ],
};

/** Pure vector path for centered table label (e.g. "T7" or "12") in mm. */
export function vectorLabelPath(label: string, cx: number, y0: number, height: number): string {
  const chars = label.toUpperCase().split("").filter((c) => c === " " || GLYPH_BARS[c]);
  const gap = height * 0.16;
  const charW = height * W;
  const spaceW = height * 0.28;
  const totalW = chars.reduce((acc, c, i) => {
    const w = c === " " ? spaceW : charW;
    return acc + w + (i > 0 ? gap : 0);
  }, 0);

  let cursor = cx - totalW / 2;
  let d = "";
  for (const ch of chars) {
    if (ch === " ") {
      cursor += spaceW + gap;
      continue;
    }
    const bars = GLYPH_BARS[ch] ?? [];
    for (const [bx, by, bw, bh] of bars) {
      d += `M${f(cursor + bx * height)} ${f(y0 + by * height)}h${f(bw * height)}v${f(bh * height)}h${f(-bw * height)}z`;
    }
    cursor += charW + gap;
  }
  return d;
}

export type CardLayout = {
  w: number;
  h: number;
  headerH: number;
  footerH: number;
  qrBoxX: number;
  qrBoxY: number;
  qrBoxSize: number;
  qrX: number;
  qrY: number;
  qrMm: number;
  quietModules: number;
  isTiny: boolean;
};

/** Computes non-overlapping layout geometry for any card size & style. */
export function computeCardLayout(
  options: QrDesignOptions,
  moduleCount: number,
): CardLayout {
  const { w, h } = resolveCardDimensions(options);
  const isTiny = Math.min(w, h) <= 45;
  const isMicro = Math.min(w, h) <= 32;

  if (options.style === "engrave") {
    const quietModules = isTiny ? 2 : 4;
    const numberBand = options.showTableNumber ? Math.max(3.6, Math.min(8, h * 0.17)) : 0;
    const pad = 0.6;
    const availW = w - pad * 2;
    const availH = h - pad * 2 - numberBand;
    const qrBoxSize = Math.max(8, Math.min(availW, availH));
    const qrMm = qrBoxSize * (moduleCount / (moduleCount + quietModules * 2));
    const quietMm = (qrBoxSize - qrMm) / 2;
    const qrBoxX = (w - qrBoxSize) / 2;
    const qrBoxY = (h - qrBoxSize - numberBand) / 2;
    return {
      w,
      h,
      headerH: 0,
      footerH: numberBand,
      qrBoxX,
      qrBoxY,
      qrBoxSize,
      qrX: qrBoxX + quietMm,
      qrY: qrBoxY + quietMm,
      qrMm,
      quietModules,
      isTiny,
    };
  }

  const showName = options.showRestaurantName && !isMicro && options.style !== "compact";
  const showNumber = options.showTableNumber;
  const visibleLangs = isMicro ? [] : isTiny ? options.langs.slice(0, 1) : options.langs;

  const pad = isMicro ? 1.2 : isTiny ? 2 : Math.max(3.5, Math.min(7, w * 0.055));
  const quietModules = isTiny ? 2 : 3;

  let headerH = 0;
  let footerH = 0;

  if (options.style === "compact") {
    headerH = options.showRestaurantName && !isMicro ? Math.max(3.2, h * 0.09) : 0;
    const numH = showNumber ? Math.max(4.4, Math.min(8, h * 0.16)) : 0;
    const langH = visibleLangs.length > 0 ? visibleLangs.length * Math.max(2.6, h * 0.06) + 1 : 0;
    footerH = numH + langH;
  } else {
    headerH =
      (showName ? Math.max(4.2, h * 0.08) : 0) +
      (showNumber ? Math.max(6.2, Math.min(13, h * 0.13)) : 0);
    if (headerH > 0) headerH += isTiny ? 1 : 2.5;
    footerH =
      visibleLangs.length > 0
        ? visibleLangs.length * Math.max(3, Math.min(5, h * 0.048)) + (isTiny ? 1.5 : 3)
        : 0;
  }

  const availW = Math.max(10, w - pad * 2);
  const availH = Math.max(10, h - pad * 2 - headerH - footerH);
  const qrBoxSize = Math.min(availW, availH);
  const qrMm = qrBoxSize * (moduleCount / (moduleCount + quietModules * 2));
  const quietMm = (qrBoxSize - qrMm) / 2;
  const qrBoxX = (w - qrBoxSize) / 2;
  const qrBoxY = pad + headerH + (availH - qrBoxSize) / 2;

  return {
    w,
    h,
    headerH,
    footerH,
    qrBoxX,
    qrBoxY,
    qrBoxSize,
    qrX: qrBoxX + quietMm,
    qrY: qrBoxY + quietMm,
    qrMm,
    quietModules,
    isTiny,
  };
}
