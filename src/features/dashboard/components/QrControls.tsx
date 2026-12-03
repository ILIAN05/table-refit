import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  resolveCardDimensions,
  type QrDesignOptions,
  type QrLang,
  type QrPreset,
  type ScanabilityReport,
} from "../qr";
import { QrAdvancedOptions } from "./QrAdvancedOptions";

type Props = {
  options: QrDesignOptions;
  hasBrandColor: boolean;
  scanability: ScanabilityReport | null;
  onChange: (patch: Partial<QrDesignOptions>) => void;
};

const SIMPLE_FORMATS: { id: Exclude<QrPreset, "large" | "custom">; label: string; size: string }[] = [
  { id: "holder", label: "Zout- & peperhouder", size: "3,5 × 4,5 cm" },
  { id: "holder_mini", label: "Kleine houder", size: "2,5 × 3 cm" },
  { id: "small", label: "Tafelsticker", size: "6 × 7 cm" },
  { id: "medium", label: "Tafelkaart", size: "9 × 9 cm" },
];

const LANGS: { id: QrLang; label: string }[] = [
  { id: "nl", label: "Nederlands" },
  { id: "fr", label: "Frans" },
  { id: "en", label: "Engels" },
];

export function QrControls({ options, hasBrandColor, scanability, onChange }: Props) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const { w, h } = resolveCardDimensions(options);
  const isEngrave = options.style === "engrave";
  const isDark = options.style === "dark";
  const isMicro = Math.min(w, h) <= 32;

  const chooseFormat = (preset: Exclude<QrPreset, "large" | "custom">) => {
    const smallHolder = preset === "holder" || preset === "holder_mini";
    const nextStyle = isEngrave ? "engrave" : isDark ? "dark" : smallHolder ? "compact" : "minimal";
    onChange({ preset, style: nextStyle });
  };

  const chooseTheme = (theme: "light" | "dark") => {
    if (theme === "dark") {
      onChange({ style: "dark" });
      return;
    }
    const smallHolder = options.preset === "holder" || options.preset === "holder_mini";
    onChange({ style: smallHolder ? "compact" : "minimal" });
  };

  const toggleLang = (lang: QrLang) => {
    const has = options.langs.includes(lang);
    onChange({ langs: has ? options.langs.filter((l) => l !== lang) : [...options.langs, lang] });
  };

  return (
    <div className="space-y-6 rounded-3xl border border-border bg-card p-5">
      <div className="space-y-2.5">
        <p className="text-base font-bold">1. Waar komt de QR-code op?</p>
        <div className="grid grid-cols-2 gap-2.5">
          {SIMPLE_FORMATS.map((fmt) => {
            const active = options.preset === fmt.id;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => chooseFormat(fmt.id)}
                className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-secondary"
                }`}
              >
                <div className="text-sm font-semibold leading-snug">{fmt.label}</div>
                <div className={`text-xs ${active ? "opacity-80" : "text-muted-foreground"}`}>{fmt.size}</div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2.5">
        <p className="text-base font-bold">2. Kleur van het kaartje</p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => chooseTheme("light")}
            className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
              !isDark && !isEngrave
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-secondary"
            }`}
          >
            <div className="text-sm font-semibold">Wit</div>
            <div className={`text-xs ${!isDark && !isEngrave ? "opacity-80" : "text-muted-foreground"}`}>
              Helder &amp; rustig
            </div>
          </button>
          <button
            type="button"
            onClick={() => chooseTheme("dark")}
            className={`rounded-2xl border px-4 py-3 text-left transition-colors ${
              isDark
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background hover:bg-secondary"
            }`}
          >
            <div className="text-sm font-semibold">Zwart</div>
            <div className={`text-xs ${isDark ? "opacity-80" : "text-muted-foreground"}`}>
              Donkere kaart
            </div>
          </button>
        </div>
      </div>

      {!isEngrave && (
        <div className="space-y-2.5">
          <p className="text-base font-bold">3. Taal op het kaartje</p>
          {isMicro ? (
            <p className="rounded-2xl bg-secondary px-3.5 py-2.5 text-xs text-muted-foreground">
              Op de kleine houder (2,5 × 3 cm) laten we de extra tekst weg zodat de QR-code goed scanbaar
              blijft.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {LANGS.map((lang) => (
                <Button
                  key={lang.id}
                  type="button"
                  variant={options.langs.includes(lang.id) ? "default" : "secondary"}
                  className="h-11 text-sm"
                  onClick={() => toggleLang(lang.id)}
                >
                  {lang.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      )}

      <div>
        <button
          type="button"
          onClick={() => setAdvancedOpen((v) => !v)}
          className="flex w-full items-center justify-between rounded-2xl bg-secondary/70 px-4 py-3 text-sm font-medium hover:bg-secondary"
        >
          <span>Meer opties (eigen maat, lasergraveren…)</span>
          {advancedOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {advancedOpen && (
          <div className="mt-4">
            <QrAdvancedOptions
              options={options}
              hasBrandColor={hasBrandColor}
              scanability={scanability}
              onChange={onChange}
            />
          </div>
        )}
      </div>
    </div>
  );
}
