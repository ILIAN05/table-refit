import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useDashboard } from "@/features/dashboard/hooks";
import { isDemoEnabled } from "@/lib/demo";
import { DEFAULT_MOCK_CONFIG, type MockConfig } from "../connectors/mock-config";
import { usePosConnection, usePosProviders, usePosSettingsActions } from "../hooks";
import { MockSettings } from "./MockSettings";
import { SyncLogList } from "./SyncLogList";

const field = "h-12 w-full rounded-xl border border-border bg-card px-3 text-base";

export function PosSettingsPage() {
  const { current } = useDashboard();
  const providers = usePosProviders();
  const connection = usePosConnection(current.id);
  const actions = usePosSettingsActions(current.id);

  const [provider, setProvider] = useState("manual");
  const [active, setActive] = useState(true);
  const [mock, setMock] = useState<MockConfig>(DEFAULT_MOCK_CONFIG);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDirty(false);
  }, [current.id]);

  useEffect(() => {
    const c = connection.data;
    if (!c || dirty) return;
    setProvider(c.provider);
    setActive(c.status !== "inactive");
    if (c.provider === "mock")
      setMock({ ...DEFAULT_MOCK_CONFIG, ...(c.config as Partial<MockConfig>) });
  }, [connection.data, dirty]);

  const allowMock = isDemoEnabled() || connection.data?.provider === "mock";
  const availableProviders = (providers.data ?? [{ id: "manual", label: "Manueel" }]).filter(
    (p) => p.id !== "mock" || allowMock,
  );
  const selected = providers.data?.find((p) => p.id === provider);
  const save = () => {
    setDirty(false);
    actions.save.mutate({ provider, active, config: provider === "mock" ? mock : {} });
  };
  const automaticActive =
    connection.data?.status === "active" && connection.data.provider !== "manual";

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Kassakoppeling</h2>
      <p className="text-muted-foreground">
        Table ReFit verwerkt geen betalingen. De klant rekent altijd af aan je geregistreerde kassa
        (GKS). Hier kies je hoe bestellingen in die kassa terechtkomen.
      </p>

      <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
        <div className="space-y-2">
          <Label htmlFor="pos-provider" className="text-base">
            Kassa
          </Label>
          <select
            id="pos-provider"
            className={field}
            value={provider}
            onChange={(e) => {
              setDirty(true);
              setProvider(e.target.value);
            }}
          >
            {availableProviders.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          {selected && <p className="text-sm text-muted-foreground">{selected.description}</p>}
        </div>
        {selected?.automatic && (
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="pos-active" className="text-base">
              Bestellingen automatisch doorsturen
            </Label>
            <Switch
              id="pos-active"
              checked={active}
              onCheckedChange={(v) => {
                setDirty(true);
                setActive(v);
              }}
            />
          </div>
        )}
        {provider === "mock" && (
          <MockSettings
            value={mock}
            onChange={(m) => {
              setDirty(true);
              setMock(m);
            }}
          />
        )}
        <Button
          className="h-12 w-full sm:w-auto"
          disabled={actions.save.isPending || connection.isLoading}
          onClick={save}
        >
          Opslaan
        </Button>
      </section>

      {automaticActive && (
        <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <h3 className="text-lg font-semibold">Acties</h3>
          <p className="text-sm text-muted-foreground">
            Nieuwe bestellingen worden automatisch verstuurd zolang het zaal- of keukenscherm open
            staat. Mislukt het, dan wordt het tot 5 keer opnieuw geprobeerd en krijgt het personeel
            een waarschuwing.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              className="h-12"
              disabled={actions.runNow.isPending}
              onClick={() => actions.runNow.mutate()}
            >
              Wachtrij nu verwerken
            </Button>
            <Button
              variant="secondary"
              className="h-12"
              disabled={actions.sync.isPending}
              onClick={() => actions.sync.mutate("menu")}
            >
              Menu naar kassa sturen
            </Button>
            <Button
              variant="secondary"
              className="h-12"
              disabled={actions.sync.isPending}
              onClick={() => actions.sync.mutate("stock")}
            >
              Voorraad naar kassa sturen
            </Button>
          </div>
        </section>
      )}

      <SyncLogList restaurantId={current.id} />
    </div>
  );
}
