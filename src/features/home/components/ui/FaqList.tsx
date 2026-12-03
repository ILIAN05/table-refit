import type { Faq } from "../../content/faq";
import { cn } from "@/lib/utils";

/** Questions with their answers open in full, a rule closing each row. */
export function FaqList({ items, className }: { items: Faq[]; className?: string }) {
  return (
    <dl className={cn("divide-y divide-site-line border-y border-site-line", className)}>
      {items.map((f) => (
        <div
          key={f.id}
          id={`vraag-${f.id}`}
          className="grid grid-cols-1 gap-2 py-6 md:grid-cols-12 md:gap-6"
        >
          <dt className="text-lg font-semibold leading-snug tracking-[-0.01em] md:col-span-5">
            {f.q}
          </dt>
          <dd className="measure text-base text-site-muted md:col-span-7">{f.a}</dd>
        </div>
      ))}
    </dl>
  );
}
