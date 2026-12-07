import type { DishIconKey } from "../home-data";

export function DishIcon({
  kind,
  className = "h-8 w-8",
}: {
  kind: DishIconKey;
  className?: string;
}) {
  if (kind === "stew") {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden>
        <ellipse cx="20" cy="29" rx="15" ry="4.5" fill="#d8ddd2" />
        <path d="M8 21h24v3.5c0 4-5.2 6.5-12 6.5s-12-2.5-12-6.5V21Z" fill="#5e4332" />
        <ellipse cx="20" cy="21" rx="12" ry="4" fill="#77533b" />
        <rect
          x="13"
          y="13"
          width="3"
          height="9"
          rx="1.2"
          fill="#e1bd73"
          transform="rotate(-12 13 13)"
        />
        <rect x="18" y="11" width="3" height="10" rx="1.2" fill="#d7ad5c" />
        <rect
          x="23"
          y="13"
          width="3"
          height="9"
          rx="1.2"
          fill="#e5c580"
          transform="rotate(11 23 13)"
        />
        <circle cx="16" cy="21.5" r="2.2" fill="#8b9c78" />
      </svg>
    );
  }

  if (kind === "croquettes") {
    return (
      <svg viewBox="0 0 40 40" className={className} aria-hidden>
        <ellipse cx="20" cy="24" rx="16" ry="10" fill="#e6eae2" />
        <ellipse cx="20" cy="23.5" rx="12.5" ry="7.5" fill="#ffffff" />
        <rect
          x="10"
          y="18"
          width="14"
          height="6.5"
          rx="3.2"
          fill="#c98e4e"
          transform="rotate(-14 17 21)"
        />
        <rect
          x="16"
          y="21"
          width="14"
          height="6.5"
          rx="3.2"
          fill="#d69c5b"
          transform="rotate(10 23 24)"
        />
        <circle cx="14" cy="17.5" r="2.5" fill="#7c9268" />
        <circle cx="27.5" cy="19" r="3" fill="#ebd278" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <path d="M12 9h16l-2.6 23H14.6L12 9Z" fill="#f0d38b" stroke="#c7b589" strokeWidth="1.2" />
      <path d="M22 20 27 6" stroke="#62665f" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.5" cy="16" r="4.2" fill="#f8e6a6" stroke="#d8b95f" strokeWidth="1" />
      <ellipse cx="23.5" cy="14" rx="3" ry="1.8" fill="#7f966e" transform="rotate(-24 23.5 14)" />
      <rect x="20.5" y="23" width="4" height="4.5" rx="1" fill="#ffffff" opacity="0.6" />
    </svg>
  );
}
