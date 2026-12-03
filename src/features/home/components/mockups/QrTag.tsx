import { useMemo } from "react";
import { engraveSvg } from "@/features/admin/engrave";
import { cn } from "@/lib/utils";
import { SITE_URL } from "../../site-config";

/**
 * The QR code as it is engraved on a table holder: the platform's own engraving file
 * (QR with error correction H, the table number in pixel digits below it).
 * It points to the website, so scanning it from the screen is harmless.
 */
export function QrTag({
  table = 4,
  className,
  tone = "wood",
}: {
  table?: number;
  className?: string;
  tone?: "wood" | "plain";
}) {
  const svg = useMemo(
    () => engraveSvg({ tableNumber: table, url: SITE_URL }, { qrMm: 30, withNumber: true }),
    [table],
  );
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 40 50";
  const d = /\sd="([^"]+)"/.exec(svg)?.[1] ?? "";
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-[18px]",
        tone === "wood"
          ? "bg-[#d8b98f] text-[#3b2716]"
          : "bg-white text-[#0a0a0a] ring-1 ring-site-line",
        className,
      )}
    >
      {/* percentage margins resolve against this tag's width, so the code scales with the tag */}
      <svg
        viewBox={viewBox}
        role="img"
        aria-label={`QR-code van tafel ${table}`}
        className="my-[6%] h-auto w-[92%]"
      >
        <path d={d} fill="currentColor" />
      </svg>
    </div>
  );
}
