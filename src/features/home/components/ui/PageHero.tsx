import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** First block of a sub-page: the h1 and its sub-line on the left line, the page's picture beside it. */
export function PageHero({
  title,
  lead,
  notice,
  actions,
  visual,
  visualClass,
}: {
  title: ReactNode;
  lead: ReactNode;
  notice?: ReactNode;
  actions?: ReactNode;
  visual?: ReactNode;
  visualClass?: string;
}) {
  return (
    <section aria-labelledby="page-title" className="bg-background">
      <div
        className={cn(
          "site-wrap grid grid-cols-1 gap-10 pb-16 pt-12 sm:pt-16 lg:grid-cols-12 lg:gap-6 lg:pb-24 lg:pt-20",
          visual && "lg:items-stretch",
        )}
      >
        <div className={cn("flex flex-col", visual ? "lg:col-span-5" : "lg:col-span-9")}>
          {notice && <div className="mb-5">{notice}</div>}
          <h1 id="page-title" className="t-h1">
            {title}
          </h1>
          <div className="t-lead measure mt-6 text-site-muted">{lead}</div>
          {actions && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
          )}
        </div>
        {visual && <div className={cn("lg:col-span-6 lg:col-start-7", visualClass)}>{visual}</div>}
      </div>
    </section>
  );
}
