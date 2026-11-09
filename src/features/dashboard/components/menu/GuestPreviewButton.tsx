import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePreviewToken } from "../../menu-hooks";

export function GuestPreviewButton({ restaurantId, isDemo }: { restaurantId: string; isDemo: boolean }) {
  const token = usePreviewToken(restaurantId);
  const t = isDemo ? "demo-t01" : token.data;
  if (!t) {
    return <span className="text-sm text-muted-foreground">{token.isLoading ? "" : "Voeg eerst een actieve tafel toe om het gastmenu te bekijken."}</span>;
  }
  return (
    <Button asChild variant="secondary" className="h-12">
      <a href={`/t/${t}`} target="_blank" rel="noreferrer"><ExternalLink className="h-5 w-5" /> Bekijk als gast</a>
    </Button>
  );
}
