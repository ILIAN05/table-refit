import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useRemoveMedia, useRestaurant, useSaveSettings } from "../hooks";
import { validateHours } from "../opening-hours";
import type { RestaurantRecord, RestaurantSettings } from "../types";
import { BrandColorPicker } from "./BrandColorPicker";
import { LogoUpload } from "./LogoUpload";
import { OpeningHoursEditor } from "./OpeningHoursEditor";

const pick = (r: RestaurantRecord): RestaurantSettings => ({
  name: r.name, logo_url: r.logo_url, opening_hours: r.opening_hours, ordering_enabled: r.ordering_enabled,
  kitchen_warn_minutes: r.kitchen_warn_minutes, kitchen_alert_minutes: r.kitchen_alert_minutes,
  max_qty_per_line: r.max_qty_per_line, max_lines_per_order: r.max_lines_per_order,
  require_first_order_confirmation: r.require_first_order_confirmation, brand_color: r.brand_color,
});

const NUMBERS = [
  ["kitchen_warn_minutes", "Keuken: oranje na (minuten)"],
  ["kitchen_alert_minutes", "Keuken: rood na (minuten)"],
  ["max_qty_per_line", "Max. aantal per gerecht"],
  ["max_lines_per_order", "Max. gerechten per bestelling"],
] as const;

export function SettingsForm({ restaurantId }: { restaurantId: string }) {
  const restaurant = useRestaurant(restaurantId);
  const save = useSaveSettings(restaurantId);
  const removeMedia = useRemoveMedia();
  const [form, setForm] = useState<RestaurantSettings | null>(null);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setForm(null);
    setDirty(false);
  }, [restaurantId]);

  useEffect(() => {
    if (restaurant.data && !dirty) setForm(pick(restaurant.data));
  }, [restaurant.data, dirty]);

  if (!restaurant.data || !form) return <p className="text-muted-foreground">Laden…</p>;
  const saved = restaurant.data;
  const set = <K extends keyof RestaurantSettings>(k: K, v: RestaurantSettings[K]) => {
    setDirty(true);
    setForm({ ...form, [k]: v });
  };
  const hoursOk = validateHours(form.opening_hours);

  const submit = () =>
    save.mutate(form, {
      onSuccess: () => {
        setDirty(false);
        if (saved.logo_url && saved.logo_url !== form.logo_url) removeMedia.mutate(saved.logo_url);
      },
    });

  return (
    <div className="space-y-6">
      {saved.is_demo && <p className="rounded-xl bg-secondary p-3 font-semibold">Demorestaurant – deze status kan je niet wijzigen</p>}
      <section className="space-y-2">
        <Label htmlFor="name" className="text-base">Naam</Label>
        <Input id="name" className="h-12 text-base" maxLength={80} value={form.name} onChange={(e) => set("name", e.target.value)} />
      </section>
      <section className="space-y-2">
        <Label className="text-base">Logo</Label>
        <LogoUpload restaurantId={restaurantId} value={form.logo_url} onChange={(url) => set("logo_url", url)} />
      </section>
      <section className="space-y-2">
        <Label className="text-base">Huiskleur</Label>
        <BrandColorPicker value={form.brand_color} onChange={(c) => set("brand_color", c)} />
      </section>
      <section className="space-y-3 rounded-2xl border border-border p-4">
        <label className="flex min-h-12 items-center justify-between gap-3 text-base">
          Bestellen ingeschakeld
          <Switch checked={form.ordering_enabled} onCheckedChange={(v) => set("ordering_enabled", v)} />
        </label>
        <label className="flex min-h-12 items-center justify-between gap-3 text-base">
          Eerste bestelling laten bevestigen door een ober
          <Switch checked={form.require_first_order_confirmation} onCheckedChange={(v) => set("require_first_order_confirmation", v)} />
        </label>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {NUMBERS.map(([key, label]) => (
          <div key={key} className="space-y-2">
            <Label htmlFor={key} className="text-base">{label}</Label>
            <Input id={key} type="number" inputMode="numeric" className="h-12 text-base" value={form[key]}
              onChange={(e) => set(key, Number(e.target.value))} />
          </div>
        ))}
      </section>
      <section className="space-y-2">
        <h2 className="text-xl font-bold">Openingsuren</h2>
        <OpeningHoursEditor value={form.opening_hours} onChange={(v) => set("opening_hours", v)} />
      </section>
      <Button className="h-14 w-full text-lg" disabled={save.isPending || !hoursOk} onClick={submit}>
        {save.isPending ? "Opslaan…" : "Opslaan"}
      </Button>
    </div>
  );
}
