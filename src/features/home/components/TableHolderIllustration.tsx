import { useId } from "react";

type TableHolderIllustrationProps = {
  className?: string;
};

export function TableHolderIllustration({ className = "w-full" }: TableHolderIllustrationProps) {
  const uid = useId().replace(/:/g, "");
  const woodId = `${uid}-wood`;
  const faceId = `${uid}-face`;
  const glassId = `${uid}-glass`;
  const pepperId = `${uid}-pep`;
  const capId = `${uid}-cap`;
  const grainId = `${uid}-grain`;

  return (
    <svg
      viewBox="0 0 360 245"
      className={className}
      role="img"
      aria-label="Houten TableRefit peper- en zouthouder met geïntegreerde QR-code"
    >
      <defs>
        <linearGradient id={woodId} x1="0" y1="0" x2="0.8" y2="1">
          <stop stopColor="#eadac0" />
          <stop offset="1" stopColor="#b99e77" />
        </linearGradient>
        <linearGradient id={faceId} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#f4e7cf" />
          <stop offset="1" stopColor="#d2b68e" />
        </linearGradient>
        <linearGradient id={glassId} x1="0" x2="1">
          <stop stopColor="#e4e6e0" />
          <stop offset="0.25" stopColor="#ffffff" />
          <stop offset="0.65" stopColor="#ecefe9" />
          <stop offset="1" stopColor="#c5c9c0" />
        </linearGradient>
        <linearGradient id={pepperId} x1="0" x2="1">
          <stop stopColor="#45413a" />
          <stop offset="0.4" stopColor="#726b61" />
          <stop offset="1" stopColor="#312e29" />
        </linearGradient>
        <linearGradient id={capId} x1="0" x2="1">
          <stop stopColor="#b5b7b1" />
          <stop offset="0.35" stopColor="#fafbf8" />
          <stop offset="1" stopColor="#949790" />
        </linearGradient>
        <pattern id={grainId} width="8" height="5" patternUnits="userSpaceOnUse">
          <path
            d="M0 2Q3 1 8 2"
            stroke="#8d7556"
            strokeOpacity="0.17"
            strokeWidth="0.45"
            fill="none"
          />
        </pattern>
      </defs>

      <ellipse cx="185" cy="216" rx="154" ry="21" fill="#2b3027" opacity="0.11" />
      <path d="M36 160 222 132 333 181 144 218Z" fill={`url(#${woodId})`} stroke="#b09773" />
      <path d="M36 160 144 218 144 231 36 173Z" fill="#aa8f6c" />
      <path d="M144 218 333 181 333 194 144 231Z" fill="#c3a57d" />
      <path d="M36 160 222 132 333 181 144 218Z" fill={`url(#${grainId})`} />

      <ellipse cx="130" cy="158" rx="30" ry="13" fill="#a28866" />
      <ellipse cx="206" cy="150" rx="30" ry="13" fill="#a28866" />

      <g>
        <path
          d="M108 74Q108 66 116 64H143Q152 66 152 74V153Q130 164 108 153Z"
          fill={`url(#${glassId})`}
          stroke="#b8bcb3"
        />
        <path d="M108 106Q130 111 152 106V153Q130 164 108 153Z" fill="#fffdf7" opacity="0.92" />
        <rect x="108" y="52" width="44" height="24" rx="8" fill={`url(#${capId})`} />
        <ellipse cx="130" cy="56" rx="20" ry="5" fill="#e2e5de" />
        <g fill="#6d7169">
          <circle cx="123" cy="56" r="1.1" />
          <circle cx="130" cy="54" r="1.1" />
          <circle cx="137" cy="56" r="1.1" />
        </g>
      </g>

      <g>
        <path
          d="M183 65Q183 57 191 55H218Q227 57 227 65V145Q205 156 183 145Z"
          fill={`url(#${glassId})`}
          stroke="#b8bcb3"
        />
        <path d="M183 86Q205 91 227 86V145Q205 156 183 145Z" fill={`url(#${pepperId})`} />
        <rect x="183" y="43" width="44" height="24" rx="8" fill={`url(#${capId})`} />
        <ellipse cx="205" cy="47" rx="20" ry="5" fill="#e2e5de" />
        <g fill="#6d7169">
          <circle cx="198" cy="47" r="1.1" />
          <circle cx="205" cy="45" r="1.1" />
          <circle cx="212" cy="47" r="1.1" />
        </g>
      </g>

      <path d="M146 210 166 157 314 130 333 181Z" fill={`url(#${faceId})`} stroke="#b79e78" />
      <path d="M146 210 166 157 314 130 333 181Z" fill={`url(#${grainId})`} />

      <g transform="translate(202 153) skewY(-10)">
        <rect width="34" height="34" rx="2.5" fill="#ffffff" />
        <g fill="#1c1f1c">
          <path d="M3 3h10v10H3z M21 3h10v10H21z M3 21h10v10H3z M15 15h4v4h-4z M21 17h4v8h-4z M27 21h4v4h-4z M16 27h5v4h-5z M27 29h4v2h-4z M16 4h3v7h-3z M4 16h7v3H4z" />
          <path d="M5 5h6v6H5z M23 5h6v6h-6z M5 23h6v6H5z" fill="#ffffff" />
          <path d="M7 7h2v2H7z M25 7h2v2h-2z M7 25h2v2H7z" />
        </g>
      </g>

      <text
        x="245"
        y="157"
        transform="rotate(-10 245 157)"
        fontSize="9"
        fontWeight="700"
        fill="#2e2a23"
      >
        TableRefit.
      </text>
      <text
        x="245"
        y="169"
        transform="rotate(-10 245 169)"
        fontSize="6"
        fontWeight="500"
        fill="#534a3d"
      >
        Scan &amp; bestel
      </text>
    </svg>
  );
}
