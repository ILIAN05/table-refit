import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delayMs?: number;
};

/**
 * Progressive-enhancement scroll reveal.
 * Renders visible during SSR and under prefers-reduced-motion so content is never hidden.
 */
export function Reveal({ children, className = "", delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) return;

    setHidden(true);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          setHidden(false);
          observer.disconnect();
        }
      },
      { rootMargin: "120px 0px 120px 0px", threshold: 0.01 },
    );

    const onHash = () => setHidden(false);
    window.addEventListener("hashchange", onHash);

    observer.observe(el);
    return () => {
      window.removeEventListener("hashchange", onHash);
      observer.disconnect();
    };
  }, []);

  return (
    <div
      ref={ref}
      {...(delayMs > 0 ? { style: { transitionDelay: `${delayMs}ms` } } : {})}
      className={`home-reveal ${hidden ? "home-reveal-hidden" : "home-reveal-visible"} ${className}`}
    >
      {children}
    </div>
  );
}
