import { describe, expect, it } from "vitest";
import { clampQrMm, engraveFileName, engraveSvg, slug } from "@/features/admin/engrave";

const table = { tableNumber: 12, url: "https://tablerefit.be/t/abc123" };

describe("engraving files", () => {
  it("contains only shapes: no frame, no text elements", () => {
    const svg = engraveSvg(table, { qrMm: 30, withNumber: true });
    expect(svg).not.toContain("<text");
    expect(svg).not.toContain("<rect");
    expect(svg).not.toContain("stroke");
    expect(svg.match(/<path /g)).toHaveLength(1);
  });
  it("is sized in mm with a quiet zone around the QR", () => {
    const svg = engraveSvg(table, { qrMm: 30, withNumber: false });
    const width = Number(/width="([\d.]+)mm"/.exec(svg)![1]);
    expect(width).toBeGreaterThan(30);
    expect(width).toBeLessThan(40);
    expect(svg).toMatch(/height="([\d.]+)mm"/);
  });
  it("is taller when the table number is engraved", () => {
    const h = (withNumber: boolean) =>
      Number(/height="([\d.]+)mm"/.exec(engraveSvg(table, { qrMm: 30, withNumber }))![1]);
    expect(h(true)).toBeGreaterThan(h(false));
  });
  it("clamps the size and names files per table", () => {
    expect(clampQrMm(5)).toBe(15);
    expect(clampQrMm(500)).toBe(100);
    expect(clampQrMm(Number.NaN)).toBe(30);
    expect(engraveFileName(3)).toBe("tafel-03.svg");
    expect(slug("Bistro Dé Houder!")).toBe("bistro-de-houder");
  });
});
