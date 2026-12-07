import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const PHONE_W = 300;
export const PHONE_H = 620;

/**
 * A phone drawn at 300×620 and scaled as a whole, so the screen inside keeps the app's real
 * proportions at every width. Set the scale with a CSS variable: className="[--phone:0.85] lg:[--phone:1]".
 */
export function PhoneFrame({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={cn("relative shrink-0 [--phone:1]", className)}
      style={
        {
          width: `calc(${PHONE_W}px * var(--phone))`,
          height: `calc(${PHONE_H}px * var(--phone))`,
        } as CSSProperties
      }
    >
      <div
        className="app-ui absolute left-0 top-0 origin-top-left rounded-[46px] bg-[#111] p-[9px] shadow-[0_40px_80px_-30px_rgba(10,10,10,0.45)]"
        style={{ width: PHONE_W, height: PHONE_H, scale: "var(--phone)" } as CSSProperties}
      >
        <div
          aria-hidden
          className="relative h-full w-full overflow-hidden rounded-[37px] bg-white text-[#0a0a0a]"
        >
          <div className="absolute left-1/2 top-[9px] z-30 h-[24px] w-[84px] -translate-x-1/2 rounded-full bg-[#111]" />
          <div className="flex h-[42px] items-end justify-between px-7 pb-1 text-[12px] font-semibold">
            <span>19:42</span>
            <span className="flex items-center gap-1">
              <span className="h-[9px] w-[15px] rounded-[3px] border border-current p-[1px]">
                <span className="block h-full w-3/4 rounded-[1px] bg-current" />
              </span>
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
