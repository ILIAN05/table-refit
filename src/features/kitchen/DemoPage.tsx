import { useCallback, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useStaffSession } from "@/features/staff/hooks";
import { clearAccess } from "@/lib/auth";
import { DEMO_TABLE_TOKENS } from "@/lib/demo";
import { joinDemoRestaurant, KITCHEN_ROLES, type MemberRole } from "./api";
import { DemoMobileSwitcher, DemoTableStrip, DemoTopBar } from "./components/DemoControls";
import { DemoKitchenPreview } from "./components/DemoKitchenPreview";
import { DemoTabletFrame } from "./components/DemoTabletFrame";
import { useDemoPreview } from "./useDemoPreview";
import { useOrderSound } from "./useDeviceFeatures";

export function DemoPage() {
  const [activeToken, setActiveToken] = useState<string>(DEMO_TABLE_TOKENS[0] ?? "demo-t01");
  const [mobilePane, setMobilePane] = useState<"guest" | "kitchen">("guest");
  const [newOrderNotice, setNewOrderNotice] = useState(false);

  const session = useStaffSession();
  const qc = useQueryClient();
  const sound = useOrderSound("demo");

  const signedIn = Boolean(session.data?.email);
  const demoKitchenMembership = session.data?.memberships.find(
    (m) => m.isDemo && KITCHEN_ROLES.includes(m.role as MemberRole),
  );
  const hasDemoKitchen = Boolean(demoKitchenMembership);

  const handleNewOrder = useCallback(() => {
    if (!hasDemoKitchen) sound.play();
    setNewOrderNotice(true);
  }, [hasDemoKitchen, sound]);

  const preview = useDemoPreview(activeToken, handleNewOrder);

  const join = useMutation({
    mutationFn: joinDemoRestaurant,
    onSuccess: () => {
      clearAccess(qc);
      return qc.invalidateQueries({ queryKey: ["staff"] });
    },
  });

  const selectPane = (pane: "guest" | "kitchen") => {
    setMobilePane(pane);
    if (pane === "kitchen") setNewOrderNotice(false);
  };

  const selectTable = (token: string) => {
    setActiveToken(token);
    setNewOrderNotice(false);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <DemoTopBar
        sessionLoading={session.isLoading}
        signedIn={signedIn}
        demoRestaurantId={demoKitchenMembership?.restaurantId}
        joinPending={join.isPending}
        onJoin={() => join.mutate()}
      />

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Demo – Bistro Devil&apos;s breath
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base lg:hidden">
            Bestel iets als gast aan tafel {preview.tableNumber} en schakel hieronder naar het
            keukenscherm om je bon meteen te zien en te bedienen.
          </p>
          <p className="mt-3 hidden text-base leading-relaxed text-muted-foreground lg:block">
            Links zie je de gsm van een gast aan tafel {preview.tableNumber}, rechts de tablet in de
            keuken. Bestel iets op de gsm en kijk hoe de bon meteen op het keukenscherm verschijnt.
          </p>
          {join.isError && (
            <p className="mt-2 text-sm text-destructive">Meedoen lukte niet. Probeer opnieuw.</p>
          )}
        </div>

        <DemoTableStrip
          activeToken={activeToken}
          tableNumber={preview.tableNumber}
          onSelectTable={selectTable}
        />

        <DemoMobileSwitcher
          pane={mobilePane}
          tableNumber={preview.tableNumber}
          activeCount={preview.tickets.length}
          showNewOrderNotice={newOrderNotice}
          onSelectPane={selectPane}
        />

        <div className="mt-6 lg:mt-8 lg:grid lg:grid-cols-[356px_minmax(0,1fr)] lg:items-start lg:gap-6 xl:grid-cols-[376px_minmax(0,1fr)] xl:gap-8">
          <div className={mobilePane === "guest" ? "block" : "hidden lg:block"}>
            <figure className="mx-auto w-full max-w-[380px] rounded-[2rem] border-[6px] border-secondary bg-secondary shadow-xl sm:rounded-[2.5rem] sm:border-[10px] sm:shadow-2xl">
              <iframe
                key={activeToken}
                title={`Gast – tafel ${preview.tableNumber}`}
                src={`/t/${activeToken}`}
                className="h-[600px] w-full rounded-[1.5rem] border-0 bg-background sm:h-[660px] sm:rounded-[1.8rem]"
              />
              <figcaption className="py-2 text-center text-sm font-medium text-secondary-foreground">
                Gast · tafel {preview.tableNumber}
              </figcaption>
            </figure>
          </div>

          <div className={mobilePane === "kitchen" ? "block min-w-0" : "hidden min-w-0 lg:block"}>
            <DemoTabletFrame
              caption={
                demoKitchenMembership
                  ? "Keuken · live personeelsscherm"
                  : `Keuken · tablet (tafel ${preview.tableNumber})`
              }
            >
              {demoKitchenMembership ? (
                <iframe
                  title="Keukenscherm"
                  src={`/kitchen?restaurant=${encodeURIComponent(demoKitchenMembership.restaurantId)}`}
                  className="h-[600px] w-full border-0 bg-background md:h-full"
                />
              ) : (
                <DemoKitchenPreview
                  restaurantName={preview.restaurantName}
                  tableNumber={preview.tableNumber}
                  tickets={preview.tickets}
                  stationOf={preview.stationOf}
                  isLoading={preview.isLoading}
                  hasOverrides={preview.hasOverrides}
                  onSetStatus={preview.setTicketStatus}
                  onResetOverrides={preview.resetOverrides}
                  sound={sound}
                />
              )}
            </DemoTabletFrame>
          </div>
        </div>
      </main>
    </div>
  );
}
