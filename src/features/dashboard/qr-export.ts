import {
  PAGE,
  cardsPerPageForSize,
  renderQrSvg,
  resolveCardDimensions,
  type CardData,
  type QrDesignOptions,
} from "./qr";

const fileBase = (c: CardData) => `tafel-${String(c.tableNumber).padStart(2, "0")}`;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function svgToCanvas(svgMarkup: string, wMm: number, hMm: number, bg: string): Promise<HTMLCanvasElement> {
  const img = new Image();
  const svg = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(svg);
  // Higher DPI (~450 dpi) for small holder prints so tiny QR modules stay razor-sharp
  const pxPerMm = Math.min(wMm, hMm) <= 45 ? 18 : 12;
  try {
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = () => rej(new Error("PNG"));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(wMm * pxPerMm);
    canvas.height = Math.round(hMm * pxPerMm);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("PNG");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function cardPngBlob(card: CardData, options: QrDesignOptions): Promise<Blob> {
  const { w, h } = resolveCardDimensions(options);
  const bg = options.style === "dark" ? "#111111" : "#ffffff";
  const canvas = await svgToCanvas(renderQrSvg(card, options), w, h, bg);
  return await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("PNG"))), "image/png"),
  );
}

async function cardPngDataUrl(card: CardData, options: QrDesignOptions): Promise<string> {
  const { w, h } = resolveCardDimensions(options);
  const bg = options.style === "dark" ? "#111111" : "#ffffff";
  const canvas = await svgToCanvas(renderQrSvg(card, options), w, h, bg);
  return canvas.toDataURL("image/png");
}

function drawCropMarks(
  pdf: { setDrawColor: (v: number) => void; setLineWidth: (v: number) => void; line: (x1: number, y1: number, x2: number, y2: number) => void },
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const len = 2.2;
  const off = 0.6;
  pdf.setDrawColor(170);
  pdf.setLineWidth(0.15);
  // top-left
  pdf.line(x - off - len, y, x - off, y);
  pdf.line(x, y - off - len, x, y - off);
  // top-right
  pdf.line(x + w + off, y, x + w + off + len, y);
  pdf.line(x + w, y - off - len, x + w, y - off);
  // bottom-left
  pdf.line(x - off - len, y + h, x - off, y + h);
  pdf.line(x, y + h + off, x, y + h + off + len);
  // bottom-right
  pdf.line(x + w + off, y + h, x + w + off + len, y + h);
  pdf.line(x + w, y + h + off, x + w, y + h + off + len);
}

async function buildPdf(cards: CardData[], options: QrDesignOptions) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const { w, h } = resolveCardDimensions(options);
  const gap = options.showCutMarks ? 5 : 3;
  const { cols, rows, perPage } = cardsPerPageForSize(w, h, gap);
  const gridW = cols * w + (cols - 1) * gap;
  const gridH = rows * h + (rows - 1) * gap;
  const startX = Math.max(PAGE.margin, (PAGE.w - gridW) / 2);
  const startY = Math.max(PAGE.margin, (PAGE.h - gridH) / 2);

  for (let i = 0; i < cards.length; i++) {
    const card = cards[i]!;
    if (i > 0 && i % perPage === 0) pdf.addPage();
    const idx = i % perPage;
    const x = startX + (idx % cols) * (w + gap);
    const y = startY + Math.floor(idx / cols) * (h + gap);
    const imgData = await cardPngDataUrl(card, options);
    pdf.addImage(imgData, "PNG", x, y, w, h);
    if (options.showCutMarks) drawCropMarks(pdf, x, y, w, h);
  }
  return pdf.output("blob");
}

export async function downloadPdf(cards: CardData[], options: QrDesignOptions, name: string) {
  download(await buildPdf(cards, options), name);
}

export async function downloadSvg(card: CardData, options: QrDesignOptions) {
  download(new Blob([renderQrSvg(card, options)], { type: "image/svg+xml" }), `${fileBase(card)}.svg`);
}

export async function downloadPng(card: CardData, options: QrDesignOptions) {
  download(await cardPngBlob(card, options), `${fileBase(card)}.png`);
}

export async function downloadZip(cards: CardData[], options: QrDesignOptions, kind: "png" | "svg") {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const { w, h } = resolveCardDimensions(options);
  for (const card of cards) {
    zip.file(
      `${fileBase(card)}.${kind}`,
      kind === "svg" ? renderQrSvg(card, options) : await cardPngBlob(card, options),
    );
  }
  const suffix = options.style === "engrave" ? "graveren" : kind;
  download(await zip.generateAsync({ type: "blob" }), `qr-codes-${suffix}-${w}x${h}mm.zip`);
}
