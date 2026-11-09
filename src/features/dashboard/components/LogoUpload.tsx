import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { useUploadLogo } from "../hooks";

type Props = { restaurantId: string; value: string | null; onChange: (url: string | null) => void };

export function LogoUpload({ restaurantId, value, onChange }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const upload = useUploadLogo(restaurantId);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-border bg-secondary">
        {value ? <img src={value} alt="Logo" className="h-full w-full object-contain" /> : <span className="text-sm text-muted-foreground">Geen logo</span>}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) upload.mutate(file, { onSuccess: (url) => onChange(url) });
        }}
      />
      <Button variant="secondary" className="h-12" disabled={upload.isPending} onClick={() => input.current?.click()}>
        {upload.isPending ? "Uploaden…" : value ? "Logo vervangen" : "Logo uploaden"}
      </Button>
      {value && <Button variant="outline" className="h-12" onClick={() => onChange(null)}>Logo verwijderen</Button>}
      <p className="w-full text-sm text-muted-foreground">PNG, JPG of WEBP, max. 5 MB. Wordt bewaard na "Opslaan".</p>
    </div>
  );
}
