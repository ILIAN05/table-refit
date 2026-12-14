import { Shakers } from "./Shakers";
import { useId } from "react";

type TableHolderIllustrationProps = {
  className?: string;
};

export const qrPath =
  "M0 0h7v1H0ZM8 0h2v1H8ZM12 0h2v1H12ZM18 0h7v1H18ZM0 1h1v1H0ZM6 1h1v1H6ZM10 1h2v1H10ZM14 1h1v1H14ZM16 1h1v1H16ZM18 1h1v1H18ZM24 1h1v1H24ZM0 2h1v1H0ZM2 2h3v1H2ZM6 2h1v1H6ZM8 2h3v1H8ZM13 2h4v1H13ZM18 2h1v1H18ZM20 2h3v1H20ZM24 2h1v1H24ZM0 3h1v1H0ZM2 3h3v1H2ZM6 3h1v1H6ZM10 3h2v1H10ZM13 3h1v1H13ZM15 3h1v1H15ZM18 3h1v1H18ZM20 3h3v1H20ZM24 3h1v1H24ZM0 4h1v1H0ZM2 4h3v1H2ZM6 4h1v1H6ZM9 4h2v1H9ZM14 4h1v1H14ZM18 4h1v1H18ZM20 4h3v1H20ZM24 4h1v1H24ZM0 5h1v1H0ZM6 5h1v1H6ZM8 5h1v1H8ZM10 5h1v1H10ZM13 5h2v1H13ZM18 5h1v1H18ZM24 5h1v1H24ZM0 6h7v1H0ZM8 6h1v1H8ZM10 6h1v1H10ZM12 6h1v1H12ZM14 6h1v1H14ZM16 6h1v1H16ZM18 6h7v1H18ZM11 7h1v1H11ZM15 7h2v1H15ZM0 8h1v1H0ZM2 8h1v1H2ZM6 8h2v1H6ZM10 8h2v1H10ZM15 8h2v1H15ZM19 8h1v1H19ZM22 8h1v1H22ZM24 8h1v1H24ZM0 9h1v1H0ZM3 9h1v1H3ZM7 9h4v1H7ZM12 9h1v1H12ZM15 9h2v1H15ZM18 9h2v1H18ZM21 9h1v1H21ZM23 9h2v1H23ZM0 10h1v1H0ZM4 10h3v1H4ZM9 10h1v1H9ZM14 10h2v1H14ZM17 10h6v1H17ZM24 10h1v1H24ZM2 11h1v1H2ZM7 11h2v1H7ZM10 11h1v1H10ZM16 11h2v1H16ZM19 11h1v1H19ZM21 11h1v1H21ZM1 12h2v1H1ZM4 12h1v1H4ZM6 12h1v1H6ZM8 12h2v1H8ZM12 12h1v1H12ZM15 12h2v1H15ZM18 12h1v1H18ZM24 12h1v1H24ZM2 13h1v1H2ZM8 13h1v1H8ZM10 13h1v1H10ZM12 13h1v1H12ZM15 13h2v1H15ZM18 13h2v1H18ZM23 13h2v1H23ZM0 14h5v1H0ZM6 14h4v1H6ZM12 14h2v1H12ZM15 14h4v1H15ZM21 14h2v1H21ZM24 14h1v1H24ZM2 15h1v1H2ZM4 15h1v1H4ZM8 15h5v1H8ZM14 15h2v1H14ZM18 15h4v1H18ZM0 16h3v1H0ZM4 16h1v1H4ZM6 16h4v1H6ZM13 16h8v1H13ZM23 16h1v1H23ZM8 17h2v1H8ZM13 17h1v1H13ZM15 17h2v1H15ZM20 17h1v1H20ZM24 17h1v1H24ZM0 18h7v1H0ZM8 18h4v1H8ZM16 18h1v1H16ZM18 18h1v1H18ZM20 18h1v1H20ZM24 18h1v1H24ZM0 19h1v1H0ZM6 19h1v1H6ZM9 19h1v1H9ZM13 19h1v1H13ZM15 19h2v1H15ZM20 19h1v1H20ZM23 19h1v1H23ZM0 20h1v1H0ZM2 20h3v1H2ZM6 20h1v1H6ZM9 20h5v1H9ZM15 20h6v1H15ZM24 20h1v1H24ZM0 21h1v1H0ZM2 21h3v1H2ZM6 21h1v1H6ZM10 21h1v1H10ZM12 21h1v1H12ZM15 21h1v1H15ZM17 21h1v1H17ZM20 21h1v1H20ZM22 21h2v1H22ZM0 22h1v1H0ZM2 22h3v1H2ZM6 22h1v1H6ZM8 22h1v1H8ZM10 22h1v1H10ZM12 22h3v1H12ZM16 22h2v1H16ZM19 22h3v1H19ZM23 22h2v1H23ZM0 23h1v1H0ZM6 23h1v1H6ZM11 23h2v1H11ZM14 23h1v1H14ZM16 23h5v1H16ZM0 24h7v1H0ZM8 24h1v1H8ZM10 24h1v1H10ZM13 24h2v1H13ZM16 24h3v1H16ZM21 24h1v1H21ZM24 24h1v1H24Z";

export function TableHolderIllustration({ className = "w-full" }: TableHolderIllustrationProps) {
  const id = useId().replace(/:/g, "");
  const paint = (name: string) => `url(#${id}-${name})`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 -4 360 265"
      className={className}
      role="img"
      aria-label="Donkerhouten TableRefit-houder met peper, zout en QR-code"
    >
      <defs>
        <linearGradient id={`${id}-walnut`} x2="0.15" y2="1">
          <stop stopColor="#a26a43" />
          <stop offset=".35" stopColor="#975c36" />
          <stop offset=".8" stopColor="#794326" />
          <stop offset="1" stopColor="#512e20" />
        </linearGradient>
        <linearGradient id={`${id}-side`} x1="0" x2="1" y2=".3">
          <stop stopColor="#372015" />
          <stop offset=".6" stopColor="#60381e" />
          <stop offset="1" stopColor="#502d22" />
        </linearGradient>
        <linearGradient id={`${id}-inside`} x2="0" y2="1">
          <stop stopColor="#603728" />
          <stop offset="1" stopColor="#2d1915" />
        </linearGradient>
        <pattern
          id={`${id}-grain`}
          width="256"
          height="74"
          patternUnits="userSpaceOnUse"
          fill="none"
          strokeWidth=".55"
        >
          {Array.from({ length: 95 }, (_, i) => {
            const y = i * 0.78;
            const bend = 4 * Math.sin(i * 0.22) + 1.4 * Math.cos(i * 0.51);
            return (
              <path
                key={i}
                d={`M0 ${y} q38 ${bend} 94 0 t85 0 T256 ${y}`}
                stroke={i % 3 ? "#260d04" : "#ffdc9b"}
                strokeWidth={0.23 + ((i * 1.377) % 1.2)}
                opacity={0.05 + (i % 4) * 0.026}
              />
            );
          })}
          <path
            stroke="#31180f"
            opacity=".22"
            d="M0 3C44 3 65 8 108 4S193 3 256 3M0 12Q40 11 67 15T148 14T256 12M0 23C70 21 65 29 141 23S211 26 256 23M0 32Q53 36 83 32T180 32T256 32M0 38C51 40 77 36 98 37S150 41 256 39M0 51Q23 50 42 46T84 46T175 48T256 48M0 56Q24 55 49 51T96 53T174 56T256 55M0 63C66 60 59 58 116 62S213 60 256 63"
          />
          <path
            stroke="#f3c397"
            opacity=".13"
            d="M0 6C50 6 80 13 126 7S190 8 256 6M0 18C100 16 70 26 156 18S201 19 256 18M0 29C66 30 55 35 123 29S202 31 256 29M0 43Q38 44 51 41T94 42T209 44T256 43M0 53Q25 52 45 48T84 49T175 51T256 50M0 65C61 63 48 59 110 64S191 63 256 67"
          />
        </pattern>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#241914" stopOpacity=".4" />
          <stop offset="1" stopColor="#33281f" stopOpacity="0" />
        </radialGradient>
        <filter id={id + "-blur"} x="-25%" y="-70%" width="150%" height="240%">
          <feGaussianBlur stdDeviation="7" />
        </filter>
        <linearGradient id={id + "-light"} x2="1" y2=".2">
          <stop stopColor="#ffc681" stopOpacity=".25" />
          <stop offset=".55" stopColor="#ffdcac" stopOpacity="0" />
          <stop offset="1" stopColor="#180b04" stopOpacity=".29" />
        </linearGradient>
      </defs>
      <path
        d="M15 184 102 153 353 193 270 230Z"
        fill="#27180d"
        opacity=".64"
        filter={paint("blur")}
      />

      <ellipse
        cx="183"
        cy="191"
        rx="173"
        ry="39"
        transform="rotate(7 183 191)"
        fill={paint("shadow")}
      />
      {/* Open back and left wall, with a thin laser-cut rim. */}
      <path d="M36 111 96 79 348 120.58V190L266 227 14 185Z" fill="#281813" />
      <path d="M96 83 341 123.5V181L96 141Z" fill={paint("inside")} />
      <path
        d="M0 0H245V56H0Z"
        transform="matrix(1 .165 0 1 96 83)"
        fill={paint("grain")}
        opacity=".5"
      />
      <path d="M96 83 43 111 21 183 96 141Z" fill="#704635" />
      <path d="M43 111 96 83 341 123.5" stroke="#ad7e5d" strokeWidth="1.2" fill="none" />
      <path d="M96 83V141" stroke="#341e16" strokeWidth="2" />

      <path d="M36 111 96 79 348 120.58 340 124 96 84 43 112Z" fill="#ab7450" />
      <Shakers />
      {/* End panel and interlocking tabs at the rear edge. */}
      <path d="M288 152.58 348 120.58V190.58L266.54 226.58Z" fill="#291711" />
      <path d="M288 156 344 126V186L269 220Z" fill={paint("side")} />
      <path
        d="M0 0H56V60L-19 54Z"
        transform="matrix(1 -.5357 0 1 288 156)"
        fill={paint("grain")}
        opacity=".5"
      />
      <path d="M288 156 344 126" stroke="#9e684c" strokeWidth="1.2" />
      <path
        d="M344 137 348 135V146L344 148ZM344 161 348 159V170L344 172ZM278 216L289 211V216L278 221ZM306 203L317 198V204L306 209ZM332 191L342 186V193L332 197Z"
        fill="#85543c"
      />

      {/* The lettering, QR and joints follow the incline of the front panel. */}
      <g transform="matrix(1 .165 -.29 1 36 111)">
        <path d="M0 0H252V74H0Z" fill="#291711" />
        <path d="M5 3H247V68H5Z" fill={paint("walnut")} />
        <path d="M5 3H247V68H5Z" fill={paint("grain")} />
        <path d="M5 3H247V68H5Z" fill={paint("light")} />
        <path d="M0 0H252L248 3H4Z" fill="#b27951" />
        <path d="M5 3H247" stroke="#c28c67" strokeWidth="1.2" />
        <path d="M5 67H247" stroke="#b37955" strokeOpacity=".6" />
        {[14, 36, 58].map((y) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d="M0 0H7V10H0ZM245 0H252V10H245Z" fill="#382019" />
            <path d="M0 1H5V9H0ZM247 1H252V9H247Z" fill="#926044" />
          </g>
        ))}
        <g transform="translate(76 9)">
          <rect width="53" height="53" rx="3" fill="#fffdf7" />
          <path transform="translate(5.5 5.5) scale(1.68)" d={qrPath} fill="#211c19" />
        </g>
        <g fill="#fff5e3" fontFamily="Inter Variable, Inter, Arial, sans-serif">
          <text x="140" y="33" fontWeight="700" fontSize="16" letterSpacing="-.7">
            TableRefit.
          </text>
          <text x="140" y="48" fontWeight="500" fontSize="10">
            Scan &amp; bestel
          </text>
        </g>
      </g>
    </svg>
  );
}
