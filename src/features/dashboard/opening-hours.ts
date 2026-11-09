import type { OpeningHours, Slot, Weekday } from "./types";

export const WEEKDAYS: { key: Weekday; label: string }[] = [
  { key: "mon", label: "Maandag" },
  { key: "tue", label: "Dinsdag" },
  { key: "wed", label: "Woensdag" },
  { key: "thu", label: "Donderdag" },
  { key: "fri", label: "Vrijdag" },
  { key: "sat", label: "Zaterdag" },
  { key: "sun", label: "Zondag" },
];

export const MAX_SLOTS_PER_DAY = 4;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

/** A slot whose end is at or before its start runs past midnight. */
export function isOvernight([start, end]: Slot) {
  return minutes(end) <= minutes(start);
}

function range(slot: Slot): [number, number] {
  const s = minutes(slot[0]);
  const e = minutes(slot[1]);
  return [s, e <= s ? e + 1440 : e];
}

/** Returns a Dutch error for the day, or null when valid. Mirrors the server check. */
export function validateDay(slots: Slot[]): string | null {
  if (slots.length > MAX_SLOTS_PER_DAY) return `Maximaal ${MAX_SLOTS_PER_DAY} blokken per dag.`;
  for (const slot of slots) {
    if (!TIME.test(slot[0]) || !TIME.test(slot[1])) return "Vul een geldig uur in (UU:MM).";
    if (slot[0] === slot[1]) return "Begin- en einduur mogen niet gelijk zijn.";
  }
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const [s1, e1] = range(slots[i]!);
      const [s2, e2] = range(slots[j]!);
      if (s1 < e2 && s2 < e1) return "Blokken mogen niet overlappen.";
    }
  }
  return null;
}

export function validateHours(hours: OpeningHours): boolean {
  return WEEKDAYS.every((d) => validateDay(hours[d.key] ?? []) === null);
}

export function sortSlots(slots: Slot[]): Slot[] {
  return [...slots].sort((a, b) => minutes(a[0]) - minutes(b[0]));
}
