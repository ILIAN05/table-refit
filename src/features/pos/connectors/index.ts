import type { PosConnector, PosProviderInfo } from "../connector";
import { manualConnector } from "./manual";
import { mockConnector } from "./mock";

/** All available connectors. A new POS: add its file in this folder and one entry here. */
export const CONNECTORS: readonly PosConnector[] = [manualConnector, mockConnector];

export function findConnector(id: string): PosConnector | null {
  return CONNECTORS.find((c) => c.id === id) ?? null;
}

export function providerInfo(): PosProviderInfo[] {
  return CONNECTORS.map(({ id, label, description, automatic }) => ({
    id,
    label,
    description,
    automatic,
  }));
}
