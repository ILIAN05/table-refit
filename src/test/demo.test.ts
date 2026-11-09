import { describe, expect, it } from "vitest";
import { DEMO_TABLE_TOKENS, isDemoEnabled } from "@/lib/demo";

describe("demo flag", () => {
  it("is hidden only when VITE_ENABLE_DEMO is 'false'", () => {
    expect(isDemoEnabled("false")).toBe(false);
    expect(isDemoEnabled(undefined)).toBe(true);
    expect(isDemoEnabled("true")).toBe(true);
  });

  it("lists tables demo-t01 to demo-t10", () => {
    expect(DEMO_TABLE_TOKENS).toHaveLength(10);
    expect(DEMO_TABLE_TOKENS[0]).toBe("demo-t01");
    expect(DEMO_TABLE_TOKENS[9]).toBe("demo-t10");
  });
});
