import { AlertTriangle } from "lucide-react";

export function MissingBadge({ langs }: { langs: Array<"fr" | "en"> }) {
  if (!langs.length) return null;
  const label = `Vertaling ontbreekt: ${langs.map((l) => l.toUpperCase()).join(", ")} (gasten zien NL)`;
  return (
    <span title={label} aria-label={label} className="inline-flex items-center gap-1 rounded-lg bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
      <AlertTriangle className="h-4 w-4" /> {langs.map((l) => l.toUpperCase()).join("/")}
    </span>
  );
}
