import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { moveId } from "../../menu-logic";
import { newGroup, newOption, type OptionGroup, type OptionRow } from "../../options-model";
import { SortableList } from "./SortableList";

type Props = { groups: OptionGroup[]; onChange: (g: OptionGroup[]) => void };

export function OptionsEditor({ groups, onChange }: Props) {
  const setGroup = (key: string, p: Partial<OptionGroup>) => onChange(groups.map((g) => (g.key === key ? { ...g, ...p } : g)));
  const setOpt = (g: OptionGroup, key: string, p: Partial<OptionRow>) =>
    setGroup(g.key, { options: g.options.map((o) => (o.key === key ? { ...o, ...p } : o)) });

  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold">Opties</legend>
      {groups.map((g) => (
        <div key={g.key} className="space-y-2 rounded-2xl border border-border p-3">
          <div className="grid grid-cols-3 gap-2">
            <Input aria-label="Groep NL" placeholder="Groep NL, bv. Cuisson" required maxLength={40} className="h-12" value={g.name} onChange={(e) => setGroup(g.key, { name: e.target.value })} />
            <Input aria-label="Groep FR" placeholder="FR" maxLength={40} className="h-12" value={g.name_fr} onChange={(e) => setGroup(g.key, { name_fr: e.target.value })} />
            <Input aria-label="Groep EN" placeholder="EN" maxLength={40} className="h-12" value={g.name_en} onChange={(e) => setGroup(g.key, { name_en: e.target.value })} />
          </div>
          <SortableList
            ids={g.options.map((o) => o.key)}
            onReorder={(ids) => setGroup(g.key, { options: ids.map((id) => g.options.find((o) => o.key === id)!) })}
          >
            {(key, handle) => {
              const o = g.options.find((x) => x.key === key)!;
              return (
                <div className="flex items-center gap-1">
                  {handle}
                  <Input aria-label="Optie NL" placeholder="Optie NL" required maxLength={40} className="h-12" value={o.name} onChange={(e) => setOpt(g, key, { name: e.target.value })} />
                  <Input aria-label="Optie FR" placeholder="FR" maxLength={40} className="h-12" value={o.name_fr} onChange={(e) => setOpt(g, key, { name_fr: e.target.value })} />
                  <Input aria-label="Optie EN" placeholder="EN" maxLength={40} className="h-12" value={o.name_en} onChange={(e) => setOpt(g, key, { name_en: e.target.value })} />
                  <Input aria-label="Meerprijs" inputMode="decimal" className="h-12 w-20" value={o.delta} onChange={(e) => setOpt(g, key, { delta: e.target.value })} />
                  <Button type="button" variant="ghost" size="icon" aria-label="Optie verwijderen" className="h-12 w-12 shrink-0"
                    onClick={() => setGroup(g.key, { options: g.options.filter((x) => x.key !== key) })}>
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              );
            }}
          </SortableList>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" className="h-11" onClick={() => setGroup(g.key, { options: [...g.options, newOption()] })}>+ Optie</Button>
            <Button type="button" variant="outline" className="h-11" disabled={groups[0]?.key === g.key}
              onClick={() => onChange(moveId(groups.map((x) => x.key), g.key, groups[groups.indexOf(g) - 1]!.key).map((id) => groups.find((x) => x.key === id)!))}>
              Groep omhoog
            </Button>
            <Button type="button" variant="ghost" className="h-11" onClick={() => onChange(groups.filter((x) => x.key !== g.key))}>Groep verwijderen</Button>
          </div>
        </div>
      ))}
      <Button type="button" variant="secondary" className="h-12" onClick={() => onChange([...groups, newGroup()])}>+ Optiegroep</Button>
      <p className="text-sm text-muted-foreground">Meerprijs in euro, mag 0 of negatief zijn (bv. -1,00). Verwijderde opties die al besteld werden, worden gearchiveerd.</p>
    </fieldset>
  );
}
