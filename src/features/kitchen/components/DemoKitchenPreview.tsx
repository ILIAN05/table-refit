import { Fragment, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { OrderStatus, Station, Ticket } from "../api";
import { useNow } from "../hooks";
import { filterTickets, type StationFilter } from "../logic";
import { CancelDialog } from "./CancelDialog";
import { DemoPreviewHeader, PREVIEW_COLUMNS, type PreviewStep } from "./DemoPreviewHeader";
import { StepHeader } from "./StepHeader";
import { TicketCard } from "./TicketCard";

type SoundControls = {
  blocked: boolean;
  muted: boolean;
  enable: () => Promise<void>;
  toggleMute: () => void;
};

type Props = {
  restaurantName: string;
  tableNumber: number;
  tickets: Ticket[];
  stationOf: (menuItemId: string) => Station | undefined;
  isLoading: boolean;
  hasOverrides: boolean;
  onSetStatus: (orderId: string, status: OrderStatus) => void;
  onResetOverrides: () => void;
  sound: SoundControls;
};

export function DemoKitchenPreview({
  restaurantName,
  tableNumber,
  tickets,
  stationOf,
  isLoading,
  hasOverrides,
  onSetStatus,
  onResetOverrides,
  sound,
}: Props) {
  const now = useNow();
  const [station, setStation] = useState<StationFilter>("all");
  const [mobileStep, setMobileStep] = useState<PreviewStep>("new");
  const [cancelling, setCancelling] = useState<Ticket | null>(null);

  const visible = useMemo(
    () => filterTickets(tickets, station, stationOf),
    [tickets, station, stationOf],
  );
  const mixedIds = useMemo(() => {
    if (station === "all") return new Set<string>();
    const fullCount = new Map(tickets.map((t) => [t.id, t.items.length]));
    return new Set(
      visible.filter((t) => (fullCount.get(t.id) ?? 0) > t.items.length).map((t) => t.id),
    );
  }, [station, tickets, visible]);

  const counts = useMemo(
    () => ({
      new: visible.filter((t) => t.status === "new").length,
      in_preparation: visible.filter((t) => t.status === "in_preparation").length,
      ready: visible.filter((t) => t.status === "ready").length,
    }),
    [visible],
  );

  const handleSoundClick = () => {
    if (sound.blocked && !sound.muted) void sound.enable();
    else sound.toggleMute();
  };

  return (
    <div className="flex h-full min-h-[520px] flex-col bg-muted text-foreground">
      <DemoPreviewHeader
        restaurantName={restaurantName}
        tableNumber={tableNumber}
        station={station}
        onStation={setStation}
        muted={sound.muted}
        onSoundClick={handleSoundClick}
        hasOverrides={hasOverrides}
        onResetOverrides={onResetOverrides}
        mobileStep={mobileStep}
        onMobileStep={setMobileStep}
        counts={counts}
      />

      <div className="flex flex-1 flex-col p-3 sm:p-4 md:grid md:min-h-0 md:grid-cols-[1fr_1.5rem_1fr_1.5rem_1fr] md:gap-1 md:overflow-hidden">
        {PREVIEW_COLUMNS.map((status, i) => {
          const list = visible.filter((t) => t.status === status);
          const showOnMobile = mobileStep === status;
          return (
            <Fragment key={status}>
              {i > 0 && (
                <div
                  aria-hidden
                  className="hidden h-[79px] items-center justify-center pt-3 text-muted-foreground md:flex"
                >
                  <ChevronRight className="h-6 w-6" strokeWidth={2.5} />
                </div>
              )}
              <section
                className={`${showOnMobile ? "flex" : "hidden"} min-h-0 flex-1 flex-col md:flex`}
              >
                <div className="hidden pb-3 pt-1 md:block">
                  <StepHeader status={status} step={i + 1} count={list.length} />
                </div>
                <div className="flex-1 space-y-3 overflow-y-auto pb-2">
                  {list.map((t) => (
                    <TicketCard
                      key={t.id}
                      ticket={t}
                      now={now}
                      role="manager"
                      warn={10}
                      alert={20}
                      busy={false}
                      hasOtherStation={mixedIds.has(t.id)}
                      onStatus={(next) => {
                        onSetStatus(t.id, next);
                        if (next === "in_preparation" || next === "ready") setMobileStep(next);
                      }}
                      onCancel={() => setCancelling(t)}
                    />
                  ))}
                  {list.length === 0 &&
                    (status === "new" && visible.length === 0 ? (
                      <div className="rounded-3xl bg-card p-6 text-center">
                        <p className="text-base font-bold text-card-foreground">
                          {isLoading
                            ? "Laden…"
                            : `Wachten op een bestelling aan tafel ${tableNumber}`}
                        </p>
                        {!isLoading && (
                          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                            Kies een gerecht of drankje op de gsm en tik op{" "}
                            <strong className="font-semibold text-foreground">
                              Bestelling plaatsen
                            </strong>
                            . De bon verschijnt hier meteen.
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="py-8 text-center text-sm text-muted-foreground">
                        Geen bestellingen
                      </p>
                    ))}
                </div>
              </section>
            </Fragment>
          );
        })}
      </div>

      <CancelDialog
        tableNumber={cancelling?.table_number ?? null}
        busy={false}
        warning={
          cancelling && mixedIds.has(cancelling.id)
            ? "Let op: deze ronde bevat ook items van de andere afdeling. Annuleren annuleert de volledige bestelling."
            : undefined
        }
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (!cancelling) return;
          onSetStatus(cancelling.id, "cancelled");
          setCancelling(null);
        }}
      />
    </div>
  );
}
