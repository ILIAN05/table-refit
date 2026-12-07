import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One app window with the address the screen really lives at. */
export function AppWindow({
  url,
  label,
  children,
  className,
}: {
  url: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("overflow-hidden rounded-[20px] border border-site-line bg-white", className)}
    >
      <div
        aria-hidden
        className="app-ui flex h-10 items-center gap-3 border-b border-[#ececec] bg-[#fafafa] px-4"
      >
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e2]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e2e2e2]" />
        </span>
        <span className="mx-auto flex h-6 min-w-0 max-w-[60%] items-center truncate rounded-full bg-white px-3 text-[11px] text-[#6b6b6b] ring-1 ring-[#ececec]">
          {url}
        </span>
        <span className="w-[42px]" />
      </div>
      <div aria-hidden className="h-[calc(100%-40px)]">
        {children}
      </div>
    </div>
  );
}
