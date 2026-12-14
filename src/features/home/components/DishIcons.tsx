import { useId } from "react";
import type { DishIconKey } from "../home-data";

export function DishIcon({
  kind,
  className = "h-8 w-8",
}: {
  kind: DishIconKey;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const fill = (name: string) => "url(#" + id + name + ")";
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={id + "gold"} x2=".15" y2="1">
          <stop stopColor="#fcd787" />
          <stop offset=".48" stopColor="#d8923e" />
          <stop offset="1" stopColor="#974922" />
        </linearGradient>
        <linearGradient id={id + "ceramic"}>
          <stop stopColor="#a39f8e" />
          <stop offset=".32" stopColor="#fffef9" />
          <stop offset=".74" stopColor="#e2ded1" />
          <stop offset="1" stopColor="#928978" />
        </linearGradient>
        <linearGradient id={id + "lemon"} x2=".35" y2="1">
          <stop stopColor="#fef3bf" />
          <stop offset="1" stopColor="#e7ad3f" />
        </linearGradient>
      </defs>
      <ellipse
        cx="33"
        cy="49"
        rx={kind === "lemonade" ? 15 : 24}
        ry="5"
        fill="#60401d"
        opacity=".14"
      />
      {kind === "stew" ? (
        <>
          <path d="M7 33Q9 51 31 51T56 33" fill={fill("ceramic")} />
          <ellipse cx="31.5" cy="32" rx="25" ry="12" fill="#fffdf7" stroke="#ddd9cb" />
          <ellipse cx="31.5" cy="32" rx="21" ry="9.5" fill="#6a351d" />
          {[
            [-32, 30],
            [-12, 31],
            [10, 34],
            [26, 36],
            [40, 38],
            [17, 40],
          ].map(([angle, x], i) => (
            <g key={i} transform={"rotate(" + angle + " " + x + " 31)"}>
              <rect x={x} y={11 + (i % 3) * 3} width="4.6" height="21" rx="1" fill={fill("gold")} />
              <path
                d={"M" + x + " " + (12 + (i % 3) * 3) + "v15"}
                stroke="#f9cd72"
                strokeWidth="1.7"
              />
            </g>
          ))}
          {[
            [15, 26],
            [22, 23],
            [30, 28],
            [20, 32],
            [37, 32],
          ].map(([x, y], i) => (
            <g
              key={i}
              transform={"translate(" + x + " " + y + ") rotate(" + (i % 2 ? 16 : -9) + ")"}
            >
              <rect width="11" height="8" rx="3" fill="#804022" />
              <path d="M0 4Q1 -2 9 1L11 3L6 5Z" fill="#b46c3e" />
            </g>
          ))}
          <path fill="#719044" d="M27 29Q20 21 17 26Q19 30 27 29Q27 20 33 23Q35 28 27 29" />
        </>
      ) : kind === "croquettes" ? (
        <>
          <ellipse cx="32" cy="34" rx="28" ry="17" fill={fill("ceramic")} />
          <ellipse cx="32" cy="32" rx="28" ry="16" fill="#fffef8" stroke="#dbd7cc" />
          <ellipse cx="32" cy="32" rx="21" ry="12" fill="#e9e6d9" />
          <path d="M29 25Q25 13 20 20Q11 14 14 23Q7 24 13 29L25 31Z" fill="#6d8644" />
          <path d="M17 24Q22 21 25 28L19 27Z" fill="#b6be68" />
          <path d="M37 18A9 9 0 0 1 52 28Z" fill="#f3cf55" stroke="#fff6c1" strokeWidth="1.5" />
          {["translate(13 30) rotate(-21)", "translate(25 33) rotate(-9)"].map((t) => (
            <g key={t} transform={t}>
              <rect width="26" height="12" y="1" rx="6" fill="#6e3616" opacity=".3" />
              <rect width="26" height="12" rx="6" fill={fill("gold")} />
              <path
                stroke="#a75b22"
                strokeDasharray="1 3 2 2"
                strokeWidth="1.4"
                d="M4 5H23M6 8H20"
              />
              <path stroke="#ffdf90" strokeDasharray="3 2 1" strokeWidth="1.5" d="M4 3H21" />
            </g>
          ))}
        </>
      ) : (
        <>
          <path d="M17 15H46L42 52Q31 56 21 52Z" fill={fill("ceramic")} stroke="#b5b4a8" />
          <path d="M19 22H44L41 49Q32 52 22 49Z" fill={fill("lemon")} />
          <ellipse cx="31.5" cy="16" rx="14.5" ry="4" fill="#fffef5" stroke="#cbcbbd" />
          <ellipse cx="31.5" cy="22" rx="12.5" ry="3" fill="#f4d480" />
          <path
            d="M34 32L42 8H51"
            stroke="#526455"
            strokeWidth="2.6"
            fill="none"
            strokeLinejoin="round"
          />
          <circle cx="23" cy="21" r="9" fill="#fff8d4" stroke="#ebba39" strokeWidth="2.5" />
          <path
            stroke="#f8d26b"
            strokeWidth="5"
            strokeDasharray="4.4 1"
            d="M28 21a5 5 0 1 1-10 0a5 5 0 1 1 10 0"
            fill="none"
          />
          <path fill="#558351" d="M32 22Q27 8 33 9Q38 11 32 22Q38 14 43 18Q41 25 32 22" />
          <path
            fill="white"
            opacity=".58"
            d="M24 33l8-2 2 8-8 2ZM34 40l6 1-1 6-6-1ZM20 16h2l3 32h-2Z"
          />
        </>
      )}
    </svg>
  );
}
