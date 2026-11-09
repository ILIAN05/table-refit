export function SoundBanner({ blocked, muted, onEnable }: { blocked: boolean; muted: boolean; onEnable: () => void }) {
  if (!blocked && !muted) return null;
  return (
    <div role="alert" className="flex items-center justify-between gap-4 bg-warning px-4 py-3 text-warning-foreground">
      <p className="text-lg font-semibold">
        {muted ? "Het geluid staat uit. Je hoort geen nieuwe bestellingen." : "De browser blokkeert het geluid. Tik om geluid voor nieuwe bestellingen aan te zetten."}
      </p>
      <button type="button" onClick={onEnable} className="h-12 shrink-0 rounded-xl bg-background px-5 font-bold text-foreground">
        Geluid aanzetten
      </button>
    </div>
  );
}
