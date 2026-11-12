import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useOrderSound } from "@/features/kitchen/useDeviceFeatures";

afterEach(() => { vi.unstubAllGlobals(); localStorage.clear(); });
it("safely handles devices without AudioContext and scopes mute state", async () => {
  vi.stubGlobal("AudioContext", undefined);
  localStorage.setItem("tablerefit:staff:muted", "1");
  const kitchen = renderHook(() => useOrderSound());
  const staff = renderHook(() => useOrderSound("staff"));
  await waitFor(() => expect(staff.result.current.muted).toBe(true));
  expect(kitchen.result.current.muted).toBe(false);
  expect(staff.result.current.blocked).toBe(true);
  act(() => staff.result.current.toggleMute());
  expect(localStorage.getItem("tablerefit:staff:muted")).toBe("0");
  expect(localStorage.getItem("tablerefit:kitchen:muted")).toBeNull();
  kitchen.unmount(); staff.unmount();
});