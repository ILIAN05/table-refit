import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { ItemDraft } from "../../menu-types";

type Props = { draft: ItemDraft; missing: Array<"fr" | "en">; onChange: (p: Partial<ItemDraft>) => void };
const LANGS = [
  { lang: "nl", n: "name", d: "description" },
  { lang: "fr", n: "name_fr", d: "description_fr" },
  { lang: "en", n: "name_en", d: "description_en" },
] as const;

export function TranslationTabs({ draft, missing, onChange }: Props) {
  return (
    <Tabs defaultValue="nl">
      <TabsList className="h-12 w-full">
        {LANGS.map(({ lang }) => (
          <TabsTrigger key={lang} value={lang} className="h-10 flex-1 gap-1">
            {lang.toUpperCase()}
            {lang !== "nl" && missing.includes(lang) && <span aria-label="Vertaling ontbreekt" className="h-2 w-2 rounded-full bg-accent-foreground" />}
          </TabsTrigger>
        ))}
      </TabsList>
      {LANGS.map(({ lang, n, d }) => (
        <TabsContent key={lang} value={lang} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor={`item-${n}`}>Naam {lang.toUpperCase()}</Label>
            <Input id={`item-${n}`} className="h-12 text-base" maxLength={80} required={lang === "nl"} value={draft[n] ?? ""} onChange={(e) => onChange({ [n]: e.target.value })} />
          </div>
          <div className="space-y-1">
            <Label htmlFor={`item-${d}`}>Beschrijving {lang.toUpperCase()}</Label>
            <Textarea id={`item-${d}`} className="text-base" maxLength={500} rows={3} value={draft[d] ?? ""} onChange={(e) => onChange({ [d]: e.target.value })} />
          </div>
          {lang !== "nl" && <p className="text-sm text-muted-foreground">Leeg gelaten? Gasten zien dan de Nederlandse tekst.</p>}
        </TabsContent>
      ))}
    </Tabs>
  );
}
