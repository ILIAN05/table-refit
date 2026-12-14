import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { HomePage } from "./HomePage";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));

it("carries a custom preview order into the local kitchen and resets between visitors", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  render(<HomePage />);
  press("Zonder gluten");
  press("Garnaalkroketten toevoegen aan voorbeeld");
  press("Garnaalkroketten toevoegen aan voorbeeld");
  fireEvent.click(screen.getByRole("link", { name: /Bekijk bestelling · 3/ }));
  press("FR");
  press("Bestelling doorgeven (3)");
  expect(screen.getAllByText("€ 53,50")).toHaveLength(2);
  expect(screen.getByText("2×")).toBeInTheDocument();
  expect(button("Eén Huislimonade meer")).toBeDisabled();
  press("Start bereiding");
  press("Markeer als klaar");
  press("Reset");
  expect(button("NL")).toHaveAttribute("aria-pressed", "true");
  expect(button("Zonder gluten")).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("link", { name: /Bekijk bestelling · 1/ })).toBeInTheDocument();
  press("Bestelling doorgeven (2)");
  press("Start bereiding");
  press("Markeer als klaar");
  press("Opnieuw testen");
  expect(button("Bestelling doorgeven (2)")).toBeEnabled();
  expect(request).not.toHaveBeenCalled();
});

it("follows a dish from the multilingual menu through service", () => {
  render(<HomePage />);
  press("Open menu");
  const menu = within(screen.getByRole("tabpanel"));
  fireEvent.click(menu.getByRole("button", { name: "EN" }));
  press(/Shrimp croquettes toevoegen/);
  const panel = () => screen.getByRole("tabpanel");
  expect(panel()).toHaveTextContent("1× toegevoegd");
  expect(panel()).toHaveTextContent("€ 16,00");
  press("Naar de keuken");
  expect(panel()).toHaveTextContent("Nieuwe bestelling");
  expect(panel()).toHaveTextContent("1× Garnaalkroketten");
  press("Gastvrijheid");
  expect(panel()).toHaveTextContent("Klaar om te serveren");
  expect(panel()).toHaveTextContent("1× Garnaalkroketten");
  press("Reset");
  expect(panel()).toHaveAccessibleName("01 Scan QR-code");
});

it("keeps the quantity limits and allows a reset even with an empty draft", () => {
  render(<HomePage />);
  press("Eén Stoofvlees & friet minder");
  press("Eén Huislimonade minder");
  expect(button("Bestelling doorgeven (0)")).toBeDisabled();
  press("Reset");
  const add = button("Eén Garnaalkroketten meer");
  for (let n = 0; n < 9; n++) fireEvent.click(add);
  expect(add).toBeDisabled();
  expect(button("Bestelling doorgeven (11)")).toBeEnabled();
  press("Reset");
  expect(button("Bestelling doorgeven (2)")).toBeEnabled();
});
