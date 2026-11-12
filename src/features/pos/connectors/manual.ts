import { NOT_SUPPORTED, type PosConnector } from "../connector";

/**
 * No link with the POS: a waiter types the order into the cash register and taps
 * "Ingeboekt in kassa" in the staff view. Orders never get a push status.
 */
export const manualConnector: PosConnector = {
  id: "manual",
  label: "Manueel",
  description: "De ober tikt de bestelling zelf in de kassa en duidt ze aan als ingeboekt.",
  automatic: false,
  parseConfig: () => ({}),
  pushOrder: async () => ({ ok: true, response: { manual: true } }),
  syncMenu: async () => NOT_SUPPORTED,
  syncStock: async () => NOT_SUPPORTED,
  getTableStatus: async () => NOT_SUPPORTED,
};
