import { CARD_SIZES, CARD_TEXT, PAGE, cardSvg, cardsPerPage, qrMatrix, type CardData, type CardSize } from "./qr";

const fileBase = (c: CardData) => `tafel-${String(c.tableNumber).padStart(2, "0")}`;

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** PNG at ~12 px/mm (≈300 dpi). */
async function cardPng(card: CardData, size: CardSize): Promise<Blob> {
  const img = new Image();
  const svg = new Blob([cardSvg(card, size)], { type: "image/svg+xml" });
  const url = URL.createObjectURL(svg);
  const { w, h } = CARD_SIZES[size];
  const scale = 12;
  try {
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("PNG")); img.src = url; });
    const canvas = document.createElement("canvas");
    canvas.width = w * scale;
    canvas.height = h * scale;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("PNG"))), "image/png"));
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function buildPdf(cards: CardData[], size: CardSize) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({ unit: "mm", format: "a4" });
  const { w, h } = CARD_SIZES[size];
  const { cols, perPage } = cardsPerPage(size);
  cards.forEach((card, i) => {
    if (i > 0 && i % perPage === 0) pdf.addPage();
    const idx = i % perPage;
    const x = PAGE.margin + (idx % cols) * w;
    const y = PAGE.margin + Math.floor(idx / cols) * h;
    const small = Math.max(2.2, w / 40) * 2.83; // mm → pt
    pdf.setDrawColor(160).setLineWidth(0.2).roundedRect(x + 0.5, y + 0.5, w - 1, h - 1, 4, 4);
    pdf.setFont("helvetica", "normal").setFontSize(small * 1.3).text(card.restaurantName, x + w / 2, y + 7, { align: "center" });
    pdf.setFont("helvetica", "bold").setFontSize(small * 2).text(`Tafel ${card.tableNumber}`, x + w / 2, y + 13.5, { align: "center" });
    const matrix = qrMatrix(card.url);
    const qrSize = Math.min(w * 0.7, h - 34);
    const cell = qrSize / matrix.length;
    const x0 = x + (w - qrSize) / 2;
    pdf.setFillColor(0, 0, 0);
    matrix.forEach((row, ry) => row.forEach((dark, rx) => { if (dark) pdf.rect(x0 + rx * cell, y + 16 + ry * cell, cell, cell, "F"); }));
    pdf.setFont("helvetica", "normal").setFontSize(small).text(CARD_TEXT, x + w / 2, y + 16 + qrSize + 7, { align: "center", maxWidth: w - 6 });
  });
  return pdf.output("blob");
}

export async function downloadPdf(cards: CardData[], size: CardSize, name: string) {
  download(await buildPdf(cards, size), name);
}

export async function downloadSvg(card: CardData, size: CardSize) {
  download(new Blob([cardSvg(card, size)], { type: "image/svg+xml" }), `${fileBase(card)}.svg`);
}

export async function downloadPng(card: CardData, size: CardSize) {
  download(await cardPng(card, size), `${fileBase(card)}.png`);
}

export async function downloadZip(cards: CardData[], size: CardSize, kind: "png" | "svg") {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  for (const card of cards) {
    zip.file(`${fileBase(card)}.${kind}`, kind === "svg" ? cardSvg(card, size) : await cardPng(card, size));
  }
  download(await zip.generateAsync({ type: "blob" }), `qr-codes-${kind}.zip`);
}
