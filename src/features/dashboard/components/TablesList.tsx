import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useDashboard, useTableActions, useTables } from "../hooks";
import type { DashboardTable } from "../types";
import { ConfirmDialog, type ConfirmRequest } from "./ConfirmDialog";
import { TableFormDialog } from "./TableFormDialog";

export function TablesList() {
  const { current } = useDashboard();
  const tables = useTables(current.id);
  const actions = useTableActions(current.id);
  const [editing, setEditing] = useState<DashboardTable | "new" | null>(null);
  const [confirm, setConfirm] = useState<ConfirmRequest>(null);
  const isOwner = current.role === "owner";
  const busy = Object.values(actions).some((m) => m.isPending);

  const toggleActive = (t: DashboardTable) => {
    const run = () => actions.setActive.mutate({ tableId: t.id, active: !t.active });
    if (t.active && t.has_open_visit) {
      setConfirm({ title: `Tafel ${t.number} deactiveren?`, description: "Er loopt nog een bezoek aan deze tafel. Gasten kunnen daarna niet meer bestellen of iemand roepen.", confirmLabel: "Deactiveren", onConfirm: run });
    } else run();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Tafels</h2>
        <Button className="h-12" onClick={() => setEditing("new")}>Tafel toevoegen</Button>
      </div>
      {tables.isLoading && <p className="text-muted-foreground">Laden…</p>}
      <ul className="space-y-2">
        {(tables.data ?? []).map((t) => (
          <li key={t.id} className={`flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-card p-3 ${t.active ? "" : "opacity-60"}`}>
            <div className="mr-auto">
              <p className="text-xl font-bold">Tafel {t.number}</p>
              <p className="text-sm text-muted-foreground">{t.area ?? "Geen zone"} · {t.active ? "Actief" : "Inactief"}{t.has_open_visit ? " · bezet" : ""}</p>
            </div>
            <Button variant="secondary" className="h-12" onClick={() => setEditing(t)}>Bewerken</Button>
            <Button variant="secondary" className="h-12" disabled={busy} onClick={() => toggleActive(t)}>{t.active ? "Deactiveren" : "Activeren"}</Button>
            <Button variant="outline" className="h-12" disabled={busy} onClick={() => setConfirm({
              title: `Nieuwe QR-code voor tafel ${t.number}?`,
              description: "De oude QR-code werkt daarna niet meer. Druk de nieuwe af.",
              confirmLabel: "Nieuwe QR-code",
              onConfirm: () => actions.regenerate.mutate(t.id),
            })}>Nieuwe QR-code</Button>
            {isOwner && (
              <Button variant="destructive" className="h-12" disabled={busy} onClick={() => setConfirm({
                title: `Tafel ${t.number} verwijderen?`,
                description: "Dit kan alleen voor tafels die nog nooit gebruikt zijn. Anders: zet de tafel op inactief.",
                confirmLabel: "Verwijderen",
                onConfirm: () => actions.remove.mutate(t.id),
              })}>Verwijderen</Button>
            )}
          </li>
        ))}
      </ul>
      <TableFormDialog
        open={editing !== null}
        table={editing === "new" ? null : editing}
        busy={busy}
        onClose={() => setEditing(null)}
        onSave={(number, area) => {
          const done = { onSuccess: () => setEditing(null) };
          if (editing === "new") actions.create.mutate({ number, area }, done);
          else if (editing) actions.update.mutate({ tableId: editing.id, number, area }, done);
        }}
      />
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
