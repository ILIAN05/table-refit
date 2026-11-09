import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { useUploadMenuImage } from "../../menu-hooks";

type Props = { restaurantId: string; value: string | null; onChange: (url: string | null) => void };

export function MenuImageUpload({ restaurantId, value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadMenuImage(restaurantId);
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary">
        {value ? <img src={value} alt="Foto gerecht" className="h-full w-full object-cover" /> : <span className="text-sm text-muted-foreground">Geen foto</span>}
      </div>
      <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload.mutate(file, { onSuccess: (url) => onChange(url) });
        }} />
      <Button type="button" variant="secondary" className="h-12" disabled={upload.isPending} onClick={() => input.current?.click()}>
        {upload.isPending ? "Uploaden…" : value ? "Foto vervangen" : "Foto uploaden"}
      </Button>
      {value && <Button type="button" variant="outline" className="h-12" onClick={() => onChange(null)}>Foto verwijderen</Button>}
      <p className="w-full text-sm text-muted-foreground">PNG, JPG of WEBP, max. 5 MB.</p>
    </div>
  );
}
