/** Demo is on unless VITE_ENABLE_DEMO is exactly "false". */
export function isDemoEnabled(flag: string | undefined = import.meta.env["VITE_ENABLE_DEMO"] as string | undefined): boolean {
  return flag !== "false";
}

export const DEMO_TABLE_TOKENS: readonly string[] = Array.from(
  { length: 10 },
  (_, i) => `demo-t${String(i + 1).padStart(2, "0")}`,
);
