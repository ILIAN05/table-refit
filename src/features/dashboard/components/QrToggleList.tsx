import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { QrDesignOptions, QrLang } from "../qr";

type Props = {
  options: QrDesignOptions;
  isMicro: boolean;
  hasBrandColor: boolean;
  onChange: (patch: Partial<QrDesignOptions>) => void;
};

const LANGS: QrLang[] = ["nl", "fr", "en"];

export function QrToggleList({ options, isMicro, hasBrandColor, onChange }: Props) {
  const isEngrave = options.style === "engrave";

  const toggleLang = (lang: QrLang) => {
    const has = options.langs.includes(lang);
    onChange({ langs: has ? options.langs.filter((l) => l !== lang) : [...options.langs, lang] });
  };

  return (
    <>
      {!isEngrave && (
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-semibold">Oproeptekst op kaart</p>
            {isMicro && (
              <span className="text-xs text-muted-foreground">Verborgen op ≤ 32 mm voor scanbaarheid</span>
            )}
          </div>
          <div className="flex gap-2">
            {LANGS.map((lang) => (
              <Button
                key={lang}
                type="button"
                disabled={isMicro}
                variant={options.langs.includes(lang) && !isMicro ? "default" : "secondary"}
                className="h-10 flex-1 uppercase"
                onClick={() => toggleLang(lang)}
              >
                {lang}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
          <span>Tafelnummer tonen</span>
          <Switch checked={options.showTableNumber} onCheckedChange={(v) => onChange({ showTableNumber: v })} />
        </label>
        {!isEngrave && (
          <>
            <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
              <span>Restaurantnaam tonen</span>
              <Switch
                checked={options.showRestaurantName}
                onCheckedChange={(v) => onChange({ showRestaurantName: v })}
              />
            </label>
            <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
              <span>Afgeronde QR-blokjes</span>
              <Switch checked={options.rounded} onCheckedChange={(v) => onChange({ rounded: v })} />
            </label>
            {hasBrandColor && (
              <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
                <span>Huiskleur als accent</span>
                <Switch
                  checked={options.useBrandColor}
                  onCheckedChange={(v) => onChange({ useBrandColor: v })}
                />
              </label>
            )}
          </>
        )}
        <label className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2.5 text-sm">
          <span>Snijtekens op A4-PDF</span>
          <Switch checked={options.showCutMarks} onCheckedChange={(v) => onChange({ showCutMarks: v })} />
        </label>
      </div>
    </>
  );
}
