/**
 * POS (kassa) connector contract. Connectors run on the server only.
 * A new POS (e.g. Lightspeed) = one new file in ./connectors that exports a PosConnector,
 * plus one line in ./connectors/index.ts. See README "Een kassa-connector toevoegen".
 */

export type PosOrderLine = {
  menu_item_id: string;
  name: string;
  quantity: number;
  unit_price: number;
  note: string | null;
  options: unknown;
};

export type PosOrder = {
  id: string;
  table_number: number;
  round_number: number;
  created_at: string;
  /** 1 = first try. */
  attempt: number;
  items: PosOrderLine[];
};

export type PosMenuItem = {
  id: string;
  name: string;
  price: number;
  available: boolean;
  category: string;
};
export type PosStockItem = { id: string; name: string; unit: string; current_stock: number };

export type PosResult =
  | { ok: true; response?: Record<string, unknown> }
  | { ok: false; error: string; response?: Record<string, unknown> };

export type PosConfig = Record<string, unknown>;

export interface PosConnector {
  /** Stored in pos_connections.provider. Lowercase, digits, - or _. */
  id: string;
  label: string;
  description: string;
  /** false = staff enters orders in the POS themselves and marks "ingeboekt in kassa". */
  automatic: boolean;
  /** Validates and normalises the settings. Throws Error("INVALID_CONFIG") when invalid. */
  parseConfig(input: unknown): PosConfig;
  pushOrder(order: PosOrder, config: PosConfig): Promise<PosResult>;
  syncMenu(items: PosMenuItem[], config: PosConfig): Promise<PosResult>;
  syncStock(items: PosStockItem[], config: PosConfig): Promise<PosResult>;
  getTableStatus(tableNumber: number, config: PosConfig): Promise<PosResult>;
}

/** Public, client-safe description of a connector. */
export type PosProviderInfo = Pick<PosConnector, "id" | "label" | "description" | "automatic">;

export const NOT_SUPPORTED: PosResult = { ok: false, error: "Niet beschikbaar bij deze kassa." };
