import { describe, expect, it } from "vitest";
import {
  DEFAULT_QR_OPTIONS,
  cardsPerPageForSize,
  computeCardLayout,
  qrModulesPath,
  resolveCardDimensions,
  scanabilityReport,
  vectorLabelPath,
} from "@/features/dashboard/qr-vector";

describe("QR vector layout & scanability", () => {
  it("resolves preset and clamped custom dimensions", () => {
    expect(resolveCardDimensions({ preset: "holder_mini", customW: 30, customH: 38 })).toEqual({
      w: 25,
      h: 30,
    });
    expect(resolveCardDimensions({ preset: "custom", customW: 10, customH: 500 })).toEqual({
      w: 18,
      h: 260,
    });
  });

  it("keeps a scannable QR size on a 25x30mm salt-and-pepper holder", () => {
    const layout = computeCardLayout(
      { ...DEFAULT_QR_OPTIONS, preset: "holder_mini", style: "compact" },
      29,
    );
    expect(layout.qrMm).toBeGreaterThan(18);
    expect(scanabilityReport(layout.qrMm, 29).status).not.toBe("too_small");
  });

  it("classifies scanability thresholds accurately", () => {
    expect(scanabilityReport(22, 29).status).toBe("good");
    expect(scanabilityReport(16, 29).status).toBe("tight");
    expect(scanabilityReport(10, 29).status).toBe("too_small");
  });

  it("accounts for gaps when computing cards per A4 page", () => {
    expect(cardsPerPageForSize(90, 90, 0).perPage).toBe(6);
    expect(cardsPerPageForSize(35, 45, 5).perPage).toBe(20);
  });

  it("merges horizontal runs in square mode and draws arcs in rounded mode", () => {
    const grid = [
      [true, true, true, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, false],
      [false, false, false, false, false, false, false, true],
    ];
    const square = qrModulesPath(grid, 0, 0, 1, false);
    expect(square).toContain("h3v1h-3z");
    expect(square).not.toContain("a0.");

    const rounded = qrModulesPath(grid, 0, 0, 1, true);
    expect(rounded).toContain("h3v1h-3z"); // finder cell stays crisp merged
    expect(rounded).toContain("a0."); // data cell at (7,7) is rounded
  });

  it("builds pure vector paths for engraving table numbers", () => {
    const path = vectorLabelPath("T12", 15, 22, 4);
    expect(path.startsWith("M")).toBe(true);
    expect(path).toContain("z");
  });
});
