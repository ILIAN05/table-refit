import type { OpeningHours } from "./types";

/** "Aan de slag" steps for a new restaurant; every step is derived from real data. */

export type SetupInput = {
  logoUrl: string | null;
  brandColor: string | null;
  openingHours: OpeningHours;
  activeTables: number;
  menuItems: number;
  members: number;
};

export type SetupStep = { id: string; label: string; to: string; done: boolean };

export function setupSteps(i: SetupInput): SetupStep[] {
  const hasHours = Object.values(i.openingHours).some((slots) => (slots?.length ?? 0) > 0);
  return [
    {
      id: "brand",
      label: "Logo of huiskleur instellen",
      to: "/dashboard/settings",
      done: !!i.logoUrl || !!i.brandColor,
    },
    { id: "hours", label: "Openingsuren invullen", to: "/dashboard/settings", done: hasHours },
    { id: "tables", label: "Tafels aanmaken", to: "/dashboard/tables", done: i.activeTables > 0 },
    { id: "menu", label: "Menu ingeven", to: "/dashboard/menu", done: i.menuItems > 0 },
    { id: "staff", label: "Personeel uitnodigen", to: "/dashboard/staff", done: i.members > 1 },
  ];
}

export function isSetupComplete(steps: SetupStep[]): boolean {
  return steps.every((s) => s.done);
}
