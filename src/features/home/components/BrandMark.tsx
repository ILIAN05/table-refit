type BrandMarkProps = {
  size?: "sm" | "md";
};

export function BrandMark({ size = "md" }: BrandMarkProps) {
  const isSmall = size === "sm";
  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        aria-hidden
        className={`grid shrink-0 -rotate-8 grid-cols-2 gap-[3px] ${
          isSmall ? "h-[18px] w-[18px]" : "h-[22px] w-[22px]"
        }`}
      >
        <span className="rounded-[2px] bg-current" />
        <span className="rounded-[2px] bg-current" />
        <span className="rounded-[2px] bg-current" />
        <span className="rounded-[2px] bg-current opacity-30" />
      </span>
      <span
        className={`font-bold tracking-[-0.055em] text-[var(--home-ink)] ${
          isSmall ? "text-[18px]" : "text-[22px] sm:text-[24px]"
        }`}
      >
        TableRefit
        <span className="text-[var(--home-sage-500)]">.</span>
      </span>
    </span>
  );
}
