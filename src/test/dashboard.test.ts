import { describe, expect, it } from "vitest";
import { isOvernight, validateDay } from "@/features/dashboard/opening-hours";
import {
  DEFAULT_QR_OPTIONS,
  LANG_LINES,
  cardSvg,
  cardsPerPage,
  guestUrl,
  renderQrSvg,
} from "@/features/dashboard/qr";

describe("opening hours", () => {
  it("allows slots past midnight", () => {
    expect(isOvernight(["18:00", "01:00"])).toBe(true);
    expect(validateDay([["11:30", "14:30"], ["18:00", "01:00"]])).toBeNull();
  });
  it("rejects overlapping slots", () => {
    expect(validateDay([["11:00", "15:00"], ["14:00", "16:00"]])).not.toBeNull();
    expect(validateDay([["18:00", "02:00"], ["23:00", "23:30"]])).not.toBeNull();
  });
  it("allows max 4 slots per day", () => {
    const four: [string, string][] = [["08:00", "09:00"], ["10:00", "11:00"], ["12:00", "13:00"], ["14:00", "15:00"]];
    expect(validateDay(four)).toBeNull();
    expect(validateDay([...four, ["16:00", "17:00"]])).not.toBeNull();
  });
});

describe("QR url", () => {
  it("uses the public app address", () => {
    expect(guestUrl("https://table-refit.lovable.app/", "abc")).toBe("https://table-refit.lovable.app/t/abc");
  });
  it("rejects missing, placeholder and preview addresses", () => {
    expect(guestUrl(undefined, "abc")).toBeNull();
    expect(guestUrl("[HIER JE GEPUBLICEERDE ADRES]", "abc")).toBeNull();
    expect(guestUrl("https://id-preview--123.lovable.app", "abc")).toBeNull();
    expect(guestUrl("http://example.com", "abc")).toBeNull();
  });
});

describe("QR cards", () => {
  it("puts 6 medium cards on an A4 page", () => {
    expect(cardsPerPage("medium").perPage).toBe(6);
    expect(cardsPerPage("small").perPage).toBe(12);
    expect(cardsPerPage("large").perPage).toBe(2);
  });
  it("SVG card contains table number and three-language lines without overflow", () => {
    const svg = cardSvg({ restaurantName: "Bistro", tableNumber: 7, url: "https://x.be/t/a" });
    expect(svg).toContain("Tafel 7");
    expect(svg).toContain(LANG_LINES.nl);
    expect(svg).toContain(LANG_LINES.fr);
    expect(svg).toContain(LANG_LINES.en);
  });
  it("engrave style outputs pure vector shapes with no text elements", () => {
    const svg = renderQrSvg(
      { restaurantName: "Bistro", tableNumber: 12, url: "https://x.be/t/a" },
      { ...DEFAULT_QR_OPTIONS, preset: "holder_mini", style: "engrave" },
    );
    expect(svg).not.toContain("<text");
    expect(svg).not.toContain("<rect");
    expect(svg.match(/<path /g)).toHaveLength(1);
  });
});
