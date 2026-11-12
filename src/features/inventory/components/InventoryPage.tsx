import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDashboard } from "@/features/dashboard/hooks";
import { useInventory } from "../hooks";
import { StockTab } from "./StockTab";
import { RecipesTab } from "./RecipesTab";
import { MovementsTab } from "./MovementsTab";

export function InventoryPage() {
  const { current } = useDashboard();
  const inventory = useInventory(current.id);
  const [historyItem, setHistoryItem] = useState<string | null>(null);
  const [tab, setTab] = useState("stock");

  const showHistory = (itemId: string) => {
    setHistoryItem(itemId);
    setTab("history");
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">Voorraad</h2>
      {inventory.isLoading && <p className="text-muted-foreground">Laden…</p>}
      {inventory.isError && (
        <p className="text-destructive">De voorraad kon niet geladen worden. Herlaad de pagina.</p>
      )}
      {inventory.data && (
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="h-auto w-full justify-start gap-1 rounded-2xl p-1">
            <TabsTrigger value="stock" className="h-11 rounded-xl px-4 text-base">
              Voorraad
            </TabsTrigger>
            <TabsTrigger value="recipes" className="h-11 rounded-xl px-4 text-base">
              Recepten
            </TabsTrigger>
            <TabsTrigger value="history" className="h-11 rounded-xl px-4 text-base">
              Historiek
            </TabsTrigger>
          </TabsList>
          <TabsContent value="stock" className="mt-4">
            <StockTab restaurantId={current.id} data={inventory.data} onShowHistory={showHistory} />
          </TabsContent>
          <TabsContent value="recipes" className="mt-4">
            <RecipesTab restaurantId={current.id} data={inventory.data} />
          </TabsContent>
          <TabsContent value="history" className="mt-4">
            <MovementsTab
              restaurantId={current.id}
              items={inventory.data.items}
              itemId={historyItem}
              onItemChange={setHistoryItem}
            />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
