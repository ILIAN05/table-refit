import { qrMatrix } from "@/features/dashboard/qr";

/**
 * Laser-engraving files for the table holders. Pure vector shapes only (no frame, no text
 * elements): every dark QR module and every digit pixel is a filled rectangle, so engraving
 * software never has to substitute a font. Error correction H keeps the code scannable with
 * small burn marks or wear.
 */

export type EngraveOptions = { qrMm: number; withNumber: boolean };
export type EngraveTable = { tableNumber: number; url: string };

export const QR_MM_MIN = 15;
export const QR_MM_MAX = 100;
export const QR_MM_DEFAULT = 30;
const QUIET_MODULES = 4;

/** 5×7 pixel font for digits; each string is one row, "1" = engraved. */
const DIGITS: Record<string, string[]> = {
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
  "3": ["11110", "00001", "00001", "01110", "00001", "00001", "11110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
};

const f = (n: number) => Number(n.toFixed(3)).toString();

/** Rows of booleans → path of rectangles, merging horizontal runs (fewer shapes for the laser). */
function gridPath(grid: boolean[][], x0: number, y0: number, cell: number): string {
  let d = "";
  grid.forEach((row, y) => {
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

function numberGrid(n: number): boolean[][] {
  const digits = String(Math.abs(Math.trunc(n))).split("");
  return Array.from({ length: 7 }, (_, y) =>
    digits.flatMap((digit, i) => [
      ...(i > 0 ? [false] : []), // 1 pixel spacing between digits
      ...(DIGITS[digit]?.[y] ?? "").split("").map((c) => c === "1"),
    ]),
  );
}

export function clampQrMm(value: number): number {
  if (!Number.isFinite(value)) return QR_MM_DEFAULT;
  return Math.min(QR_MM_MAX, Math.max(QR_MM_MIN, Math.round(value)));
}

/** SVG in millimetres: QR (with quiet zone) and optionally the table number below it. */
export function engraveSvg(table: EngraveTable, options: EngraveOptions): string {
  const qrMm = clampQrMm(options.qrMm);
  const matrix = qrMatrix(table.url, "H");
  const cell = qrMm / matrix.length;
  const quiet = QUIET_MODULES * cell;
  const width = qrMm + 2 * quiet;
  let height = width;
  let path = gridPath(matrix, quiet, quiet, cell);

  if (options.withNumber) {
    const grid = numberGrid(table.tableNumber);
    const pixel = Math.max(0.6, (qrMm * 0.18) / 7); // digit height ≈ 18% of the QR, min ~4 mm
    const numberWidth = (grid[0]?.length ?? 0) * pixel;
    const y0 = width; // directly under the quiet zone
    path += gridPath(grid, (width - numberWidth) / 2, y0, pixel);
    height = y0 + 7 * pixel + quiet;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${f(width)}mm" height="${f(height)}mm" viewBox="0 0 ${f(width)} ${f(height)}">
<path d="${path}" fill="#000"/>
</svg>`;
}

export function slug(name: string): string {
  const s = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return s || "restaurant";
}

export const engraveFileName = (n: number) => `tafel-${String(n).padStart(2, "0")}.svg`;

/** Zip with one SVG per table, downloaded in the browser. */
export async function downloadEngraveZip(
  restaurantName: string,
  tables: EngraveTable[],
  options: EngraveOptions,
) {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const t of tables) zip.file(engraveFileName(t.tableNumber), engraveSvg(t, options));
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${slug(restaurantName)}-graveren-${clampQrMm(options.qrMm)}mm.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
