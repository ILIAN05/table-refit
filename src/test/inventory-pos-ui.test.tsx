import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import type { InventoryData } from "@/features/inventory/types";

// ---- mocks: no database in tests ----
const mutate = vi.fn();
const mutation = () => ({ mutate, isPending: false });

vi.mock("@/features/dashboard/hooks", () => ({
  useDashboard: () => ({
    current: { id: "r1", name: "Bistro", role: "manager" },
    restaurants: [],
    select: () => undefined,
  }),
}));

const data: InventoryData = {
  items: [
    {
      id: "steak",
      name: "Steak 250 g",
      unit: "st",
      current_stock: 20,
      low_stock_threshold: 5,
      archived_at: null,
    },
    {
      id: "ijs",
      name: "Vanille-ijs",
      unit: "portie",
      current_stock: 2,
      low_stock_threshold: 3,
      archived_at: null,
    },
    {
      id: "frieten",
      name: "Frieten",
      unit: "kg",
      current_stock: 1.1,
      low_stock_threshold: 0,
      archived_at: null,
    },
  ],
  lines: [
    { menu_item_id: "d1", inventory_item_id: "steak", quantity_per_portion: 1 },
    { menu_item_id: "d1", inventory_item_id: "frieten", quantity_per_portion: 0.25 },
  ],
  dishes: [
    {
      id: "d1",
      name: "Steak-friet",
      category: "Hoofdgerechten",
      category_sort: 1,
      sort_order: 1,
      sold_out: false,
    },
    {
      id: "d2",
      name: "Stoofvlees",
      category: "Hoofdgerechten",
      category_sort: 1,
      sort_order: 2,
      sold_out: false,
    },
  ],
};

vi.mock("@/features/inventory/hooks", () => ({
  useInventory: () => ({ data, isLoading: false, isError: false }),
  useMovements: () => ({ data: [], isLoading: false }),
  useLowStockCount: () => 1,
  useInventoryActions: () => ({
    save: mutation(),
    archive: mutation(),
    movement: mutation(),
    recipe: mutation(),
  }),
}));

// stable objects, like React Query returns them (a new object every render would loop the effects)
const posConnection = {
  data: {
    provider: "mock",
    config: { mode: "random", failure_rate: 0.3, latency_ms: 0 },
    status: "active",
  },
  isLoading: false,
};

vi.mock("@/features/pos/hooks", () => ({
  usePosProviders: () => ({
    data: [
      { id: "manual", label: "Manueel", description: "Manueel inboeken", automatic: false },
      { id: "mock", label: "Testkassa (mock)", description: "Testkassa", automatic: true },
    ],
  }),
  usePosConnection: () => posConnection,
  useSyncLog: () => ({
    data: [
      {
        id: "l1",
        order_id: "1234567890",
        action: "push_order",
        success: false,
        attempt: 2,
        error: "Kassa niet bereikbaar",
        created_at: "2026-11-09T12:00:00Z",
      },
    ],
    isLoading: false,
  }),
  usePosSettingsActions: () => ({ save: mutation(), sync: mutation(), runNow: mutation() }),
  usePosQueueRunner: () => undefined,
  useRetryPosOrder: () => mutation(),
}));

import { InventoryPage } from "@/features/inventory/components/InventoryPage";
import { MovementDialog } from "@/features/inventory/components/MovementDialog";
import { PosSettingsPage } from "@/features/pos/components/PosSettingsPage";
import { PosOrderStatus } from "@/features/pos/components/PosOrderStatus";
import { routeTree } from "@/routeTree.gen";

beforeEach(() => mutate.mockReset());

describe("inventory page", () => {
  it("lists stock with a low-stock warning, most critical first", () => {
    render(<InventoryPage />);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("1 item heeft een lage voorraad");
    expect(alert).toHaveTextContent("Vanille-ijs (2 portie)");
    const names = screen
      .getAllByText(/^(Steak 250 g|Vanille-ijs|Frieten)$/)
      .map((n) => n.textContent);
    expect(names).toEqual(["Vanille-ijs", "Frieten", "Steak 250 g"]);
  });

  it("books a delivery through the movement dialog", () => {
    render(<InventoryPage />);
    const row = screen.getByText("Steak 250 g").closest("li")!;
    fireEvent.click(within(row).getByRole("button", { name: "Levering" }));
    fireEvent.change(screen.getByLabelText(/Geleverde hoeveelheid/), { target: { value: "12" } });
    expect(screen.getByText(/Nieuwe voorraad/)).toHaveTextContent("32 st");
    fireEvent.click(screen.getByRole("button", { name: "Boeken" }));
    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ itemId: "steak", delta: 12, reason: "delivery" }),
      expect.anything(),
    );
  });

  it("shows recipes with portions left and untracked dishes", () => {
    render(<InventoryPage />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Recepten" }));
    expect(screen.getByText("Nog 4 porties mogelijk")).toBeInTheDocument();
    expect(screen.getByText("Geen recept – voorraad niet bijgehouden")).toBeInTheDocument();
  });
});

describe("movement dialog", () => {
  it("count: sends the counted level so the delta is computed from live stock", () => {
    const onSave = vi.fn();
    render(
      <MovementDialog
        request={{ item: data.items[0]!, mode: "count" }}
        busy={false}
        onClose={() => undefined}
        onSave={onSave}
      />,
    );
    fireEvent.change(screen.getByLabelText(/Getelde voorraad/), { target: { value: "18" } });
    fireEvent.click(screen.getByRole("button", { name: "Boeken" }));
    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({ countedLevel: 18, delta: -2, reason: "manual_correction" }),
    );
  });

  it("correction: requires a reason and blocks negative stock", () => {
    render(
      <MovementDialog
        request={{ item: data.items[1]!, mode: "correction" }}
        busy={false}
        onClose={() => undefined}
        onSave={vi.fn()}
      />,
    );
    const book = screen.getByRole("button", { name: "Boeken" });
    fireEvent.change(screen.getByLabelText(/Wijziging/), { target: { value: "-1" } });
    expect(book).toBeDisabled(); // no reason yet
    fireEvent.change(screen.getByLabelText("Reden"), { target: { value: "breuk" } });
    expect(book).toBeEnabled();
    fireEvent.change(screen.getByLabelText(/Wijziging/), { target: { value: "-3" } });
    expect(book).toBeDisabled();
    expect(screen.getByText(/onder 0 gaan/)).toBeInTheDocument();
  });
});

describe("POS", () => {
  it("dashboard shows the mock settings, actions and the log", () => {
    render(<PosSettingsPage />);
    expect(screen.getByRole("radio", { name: "Soms mislukt" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("button", { name: "Wachtrij nu verwerken" })).toBeInTheDocument();
    expect(screen.getByText("Kassa niet bereikbaar")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Opslaan" }));
    expect(mutate).toHaveBeenCalledWith({
      provider: "mock",
      active: true,
      config: { mode: "random", failure_rate: 0.3, latency_ms: 0 },
    });
  });

  it("staff view warns about a failed order and can retry", () => {
    const onRetry = vi.fn();
    render(
      <PosOrderStatus
        order={{ status: "new", pos_push_status: "failed", pos_last_error: "Time-out" }}
        busy={false}
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Niet in de kassa geraakt");
    fireEvent.click(screen.getByRole("button", { name: "Opnieuw proberen" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("shows nothing for manual or delivered orders", () => {
    const { container } = render(
      <>
        <PosOrderStatus
          order={{ status: "new", pos_push_status: null }}
          busy={false}
          onRetry={() => undefined}
        />
        <PosOrderStatus
          order={{ status: "new", pos_push_status: "sent" }}
          busy={false}
          onRetry={() => undefined}
        />
      </>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("routes", () => {
  it("has the new dashboard pages", () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(router.matchRoutes("/dashboard/inventory").at(-1)?.routeId).toBe("/dashboard/inventory");
    expect(router.matchRoutes("/dashboard/pos").at(-1)?.routeId).toBe("/dashboard/pos");
  });
});
