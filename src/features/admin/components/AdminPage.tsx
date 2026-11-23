import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { ConfirmDialog, type ConfirmRequest } from "@/features/dashboard/components/ConfirmDialog";
import type { AdminRestaurant } from "../api";
import { useAdminRestaurants, useSetAccountStatus } from "../hooks";
import { adminErrorText } from "../texts";
import { CreateRestaurantDialog } from "./CreateRestaurantDialog";
import { EngraveDialog } from "./EngraveDialog";
import { RestaurantRow } from "./RestaurantRow";

export function AdminPage() {
  const restaurants = useAdminRestaurants();
  const setStatus = useSetAccountStatus();
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmRequest>(null);
  const [engraving, setEngraving] = useState<AdminRestaurant | null>(null);

  const askSuspend = (r: AdminRestaurant) =>
    setConfirm({
      title: `${r.name} schorsen?`,
      description:
        "Gasten kunnen dan niet meer bestellen of het personeel roepen. Het personeel kan nog aanmelden. Je kan dit altijd terugzetten.",
      confirmLabel: "Schorsen",
      onConfirm: () =>
        setStatus.mutate(
          { id: r.id, status: "suspended" },
          {
            onSuccess: () => toast.success(`${r.name} is geschorst`),
            onError: (e) => toast.error(adminErrorText(e)),
          },
        ),
    });

  const list = restaurants.data ?? [];
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Toaster position="top-center" />
      <header className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-3">
        <h1 className="mr-auto text-2xl font-bold">Platformbeheer</h1>
        <Button className="h-12 px-5 text-base" onClick={() => setCreating(true)}>
          Nieuw restaurant
        </Button>
        <Link
          to="/login"
          className="flex h-12 items-center rounded-xl bg-secondary px-4 font-semibold text-secondary-foreground"
        >
          Account
        </Link>
      </header>
      <main className="mx-auto max-w-4xl space-y-4 p-4">
        <p className="text-muted-foreground">
          {list.length} restaurants · {list.filter((r) => r.account_status === "active").length}{" "}
          actief · {list.filter((r) => r.account_status === "trial").length} in proef
        </p>
        {restaurants.isPending && <p className="text-muted-foreground">Laden…</p>}
        {restaurants.isError && (
          <p className="text-destructive">{adminErrorText(restaurants.error)}</p>
        )}
        <ul className="space-y-3">
          {list.map((r) => (
            <RestaurantRow
              key={r.id}
              restaurant={r}
              onSuspend={askSuspend}
              onEngrave={setEngraving}
            />
          ))}
        </ul>
      </main>
      <CreateRestaurantDialog open={creating} onOpenChange={setCreating} />
      <EngraveDialog restaurant={engraving} onClose={() => setEngraving(null)} />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
