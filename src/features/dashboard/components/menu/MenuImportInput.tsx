import { useRef } from "react";
import { Copy, FileUp, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MENU_IMPORT_PROMPT, SAMPLE_CSV } from "../../menu-import";

type Props = {
  raw: string;
  parseError: string | null;
  onChange: (value: string) => void;
  onAnalyze: (value: string) => void;
  onCancel: () => void;
};

export function MenuImportInput({ raw, parseError, onChange, onAnalyze, onCancel }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(MENU_IMPORT_PROMPT);
      toast.success("AI-prompt gekopieerd. Plak samen met een foto of PDF van de menukaart.");
    } catch {
      toast.error("Kopiëren mislukt.");
    }
  };

  const downloadCsvTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tablerefit-menu-voorbeeld.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    onChange(text);
    onAnalyze(text);
  };

  return (
    <div className="mt-4 space-y-4">
      <div className="rounded-2xl bg-secondary p-4 space-y-2">
        <p className="flex items-center gap-2 font-semibold">
          <Sparkles className="h-4 w-4" /> Snelste manier (met foto of PDF)
        </p>
        <p className="text-sm text-muted-foreground">
          Kopieer de prompt hieronder en plak die samen met een foto, PDF of website van de
          menukaart in ChatGPT, Claude of Gemini. Plak de JSON die je terugkrijgt in het vak.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <Button type="button" className="h-11" onClick={copyPrompt}>
            <Copy className="mr-2 h-4 w-4" /> Kopieer AI-prompt
          </Button>
          <Button type="button" variant="outline" className="h-11" onClick={downloadCsvTemplate}>
            CSV-voorbeeld downloaden
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="font-semibold">JSON of CSV plakken</span>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.csv,.txt,application/json,text/csv"
          className="hidden"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <Button type="button" variant="secondary" className="h-10" onClick={() => fileRef.current?.click()}>
          <FileUp className="mr-2 h-4 w-4" /> Bestand kiezen
        </Button>
      </div>

      <Textarea
        rows={11}
        className="rounded-2xl font-mono text-xs"
        placeholder="Plak hier de JSON van ChatGPT/Claude of een CSV-bestand (categorie;station;naam;prijs;...)"
        value={raw}
        onChange={(e) => onChange(e.target.value)}
      />

      {parseError && (
        <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm font-medium text-destructive">
          {parseError}
        </p>
      )}

      <div className="flex gap-2 pt-2">
        <Button type="button" variant="outline" className="h-12 flex-1" onClick={onCancel}>
          Annuleren
        </Button>
        <Button type="button" className="h-12 flex-1" disabled={!raw.trim()} onClick={() => onAnalyze(raw)}>
          Voorbeeld bekijken
        </Button>
      </div>
    </div>
  );
}
