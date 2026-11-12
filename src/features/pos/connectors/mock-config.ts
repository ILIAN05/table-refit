/** Settings of the mock POS. Separate file so the dashboard form can use it without loading the connector. */

export type MockMode = "success" | "fail" | "random";
export type MockConfig = { mode: MockMode; failure_rate: number; latency_ms: number };

export const DEFAULT_MOCK_CONFIG: MockConfig = {
  mode: "success",
  failure_rate: 0.3,
  latency_ms: 300,
};

export function parseMockConfig(input: unknown): MockConfig {
  const c = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const mode = c["mode"] ?? DEFAULT_MOCK_CONFIG.mode;
  const rate = c["failure_rate"] ?? DEFAULT_MOCK_CONFIG.failure_rate;
  const latency = c["latency_ms"] ?? DEFAULT_MOCK_CONFIG.latency_ms;
  if (mode !== "success" && mode !== "fail" && mode !== "random") throw new Error("INVALID_CONFIG");
  if (typeof rate !== "number" || !(rate >= 0 && rate <= 1)) throw new Error("INVALID_CONFIG");
  if (typeof latency !== "number" || !Number.isInteger(latency) || latency < 0 || latency > 2000) {
    throw new Error("INVALID_CONFIG");
  }
  return { mode, failure_rate: rate, latency_ms: latency };
}
