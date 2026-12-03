import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import type { ImportProgress, ImportResult } from "../../menu-api";
import { useImportMenu } from "../../menu-hooks";
import { countSelectedImport, parseMenuImport, type MenuImportPlan } from "../../menu-import";
import type { MenuCategory, MenuItem } from "../../menu-types";
import { MenuImportInput } from "./MenuImportInput";
import { MenuImportPreview } from "./MenuImportPreview";

type Props = {
  open: boolean;
  restaurantId: string;
  categories: MenuCategory[];
  items: MenuItem[];
  onClose: () => void;
};

export function MenuImportSheet({ open, restaurantId, categories, items, onClose }: Props) {
  const [raw, setRaw] = useState("");
  const [plan, setPlan] = useState<MenuImportPlan | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const importer = useImportMenu(restaurantId);

  const reset = () => {
    setRaw("");
    setPlan(null);
    setParseError(null);
    setProgress(null);
    setResult(null);
  };

  const handleClose = () => {
    if (importer.isPending) return;
    reset();
    onClose();
  };

  const analyze = (input: string) => {
    const parsed = parseMenuImport(input, categories, items);
    if (parsed.errors.length > 0) {
      setParseError(parsed.errors.join(" "));
      setPlan(null);
      return;
    }
    setParseError(null);
    setResult(null);
    setPlan(parsed);
  };

  const toggleItem = (catKey: string, itemKey: string, selected: boolean) => {
    setPlan((prev) =>
      prev
        ? {
            ...prev,
            categories: prev.categories.map((c) =>
              c.key === catKey
                ? { ...c, items: c.items.map((i) => (i.key === itemKey ? { ...i, selected } : i)) }
                : c,
            ),
          }
        : null,
    );
  };

  const toggleCategory = (catKey: string, selected: boolean) => {
    setPlan((prev) =>
      prev
        ? {
            ...prev,
            categories: prev.categories.map((c) =>
              c.key === catKey
                ? { ...c, items: c.items.map((i) => (i.errors.length === 0 ? { ...i, selected } : i)) }
                : c,
            ),
          }
        : null,
    );
  };

  const runImport = () => {
    if (!plan) return;
    const counts = countSelectedImport(plan);
    setProgress({ done: 0, total: counts.items });
    importer.mutate(
      { categories: plan.categories, onProgress: (p) => setProgress(p) },
      {
        onSuccess: (res) => {
          setResult(res);
          setProgress(null);
          if (res.failed.length === 0) {
            toast.success(`${res.importedItems} gerechten geïmporteerd.`);
            reset();
            onClose();
          } else {
            toast.error(`${res.importedItems} geïmporteerd, ${res.failed.length} mislukt.`);
          }
        },
        onError: () => setProgress(null),
      },
    );
  };

  const counts = plan ? countSelectedImport(plan) : null;
  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && handleClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle className="text-2xl">Menu importeren</SheetTitle>
        </SheetHeader>

        {!plan ? (
          <MenuImportInput
            raw={raw}
            parseError={parseError}
            onChange={setRaw}
            onAnalyze={analyze}
            onCancel={handleClose}
          />
        ) : (
          <div className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2 rounded-2xl bg-secondary p-3 text-sm">
              <span className="font-semibold">{counts?.items ?? 0} gerechten geselecteerd</span>
              <span className="text-muted-foreground">
                · {counts?.categories ?? 0} categorieën ({counts?.newCategories ?? 0} nieuw)
              </span>
              {(counts?.errorItems ?? 0) > 0 && (
                <span className="font-medium text-destructive">· {counts?.errorItems} met fout</span>
              )}
              {(counts?.warningItems ?? 0) > 0 && (
                <span className="font-medium text-amber-700">· {counts?.warningItems} met opmerking</span>
              )}
            </div>

            {plan.warnings.length > 0 && (
              <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{plan.warnings.join(" ")}</p>
            )}

            {progress && (
              <div className="space-y-1.5 rounded-2xl border border-border p-3">
                <p className="text-sm font-medium">
                  Bezig met importeren… {progress.done} / {progress.total}
                </p>
                <Progress value={pct} />
              </div>
            )}

            {result && result.failed.length > 0 && (
              <div role="alert" className="rounded-2xl bg-destructive/10 p-3 text-sm text-destructive space-y-1">
                <p className="font-semibold">
                  {result.importedItems} gerechten opgeslagen, {result.failed.length} mislukt:
                </p>
                <ul className="list-disc pl-5 text-xs">
                  {result.failed.map((f, idx) => (
                    <li key={idx}>{f.name} ({f.error})</li>
                  ))}
                </ul>
              </div>
            )}

            <MenuImportPreview
              categories={plan.categories}
              onToggleItem={toggleItem}
              onToggleCategory={toggleCategory}
            />

            <div className="sticky bottom-0 flex gap-2 bg-background py-3">
              <Button
                type="button"
                variant="outline"
                className="h-12 flex-1"
                disabled={importer.isPending}
                onClick={() => setPlan(null)}
              >
                Terug
              </Button>
              <Button
                type="button"
                className="h-12 flex-1"
                disabled={importer.isPending || !counts?.items}
                onClick={runImport}
              >
                {importer.isPending ? "Importeren…" : `${counts?.items ?? 0} gerechten importeren`}
              </Button>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
