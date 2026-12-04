import { useEffect, useRef, useState, type ReactNode } from "react";
import { computeTabletScale } from "../demo-preview";

const BASE_WIDTH = 1040;
const DISPLAY_HEIGHT = 660;

type Props = {
  caption: string;
  children: ReactNode;
};

/**
 * Renders full-width native mobile layout on phones (< 768px) and a proportionally
 * scaled 3-column tablet screen on tablets and desktops (>= 768px), keeping one child mounted.
 */
export function DemoTabletFrame({ caption, children }: Props) {
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [isPhone, setIsPhone] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false,
  );
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => setIsPhone(e.matches);
    setIsPhone(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const el = screenRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width ?? 0;
      if (next > 0) setWidth(next);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = computeTabletScale(width, BASE_WIDTH);
  const virtualHeight = Math.round(DISPLAY_HEIGHT / scale);

  return (
    <figure className="w-full rounded-3xl border border-border bg-secondary p-1.5 shadow-xl md:rounded-[2rem] md:border-[10px] md:border-secondary md:p-0 md:shadow-2xl">
      <div
        ref={screenRef}
        style={isPhone ? undefined : { height: DISPLAY_HEIGHT }}
        className="relative w-full overflow-hidden rounded-2xl bg-background md:rounded-xl"
      >
        <div
          style={
            isPhone
              ? undefined
              : {
                  width: BASE_WIDTH,
                  height: virtualHeight,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }
          }
          className={isPhone ? "w-full" : "absolute left-0 top-0"}
        >
          {children}
        </div>
      </div>
      <figcaption className="py-2 text-center text-sm font-medium text-secondary-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
