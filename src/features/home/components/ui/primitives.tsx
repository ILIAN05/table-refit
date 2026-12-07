import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

/** Every public page the website links to. */
export type SitePath =
  | "/"
  | "/hoe-het-werkt"
  | "/demo-aanvragen"
  | "/over-ons"
  | "/step-up-fair"
  | "/contact"
  | "/veelgestelde-vragen"
  | "/privacy"
  | "/login";

type ButtonVariant = "primary" | "secondary" | "inverse";

type SiteButtonProps = {
  children: ReactNode;
  variant?: ButtonVariant;
  arrow?: boolean;
  className?: string;
} & (
  | {
      to: SitePath;
      hash?: string | undefined;
      search?: Record<string, string> | undefined;
      href?: never;
    }
  | { href: string; to?: never }
);

export function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      width="16"
      height="16"
      className={cn("btn-arrow shrink-0", className)}
    >
      <path
        d="M2 8h11M9 3.5 13.5 8 9 12.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SiteButton(props: SiteButtonProps) {
  const { children, variant = "primary", arrow = false, className } = props;
  const classes = cn("site-btn", `site-btn--${variant}`, className);
  const inner = (
    <>
      {children}
      {arrow && <Arrow />}
    </>
  );
  if (props.href !== undefined) {
    const external = /^https?:/.test(props.href);
    return (
      <a
        href={props.href}
        className={classes}
        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      >
        {inner}
      </a>
    );
  }
  return (
    <Link
      to={props.to}
      {...(props.hash ? { hash: props.hash } : {})}
      search={props.search as never}
      className={classes}
    >
      {inner}
    </Link>
  );
}

type Tone = "plain" | "surface" | "dark";
const TONES: Record<Tone, string> = {
  plain: "bg-background text-foreground",
  surface: "bg-site-surface text-foreground",
  dark: "bg-site-dark text-white",
};

export function Section({
  id,
  tone = "plain",
  className,
  children,
  labelledBy,
}: {
  id?: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
  labelledBy?: string;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn("site-section", TONES[tone], className)}
    >
      <div className="site-wrap">{children}</div>
    </section>
  );
}

/** The h2 on the left line with one or two sentences under it. */
export function SectionHead({
  id,
  title,
  intro,
  aside,
  className,
  dark = false,
}: {
  id?: string;
  title: ReactNode;
  intro?: ReactNode;
  aside?: ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn("section-head grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end", className)}
    >
      <div className="lg:col-span-7">
        <h2 id={id} className="t-h2 max-w-[18ch]">
          {title}
        </h2>
        {intro && (
          <p className={cn("t-lead measure mt-5", dark ? "text-white/75" : "text-site-muted")}>
            {intro}
          </p>
        )}
      </div>
      {aside && <div className="lg:col-span-5 lg:justify-self-end">{aside}</div>}
    </div>
  );
}

/** A text link with an arrow and the drawn underline. */
export function ArrowLink({
  to,
  hash,
  children,
  className,
}: {
  to: SitePath;
  hash?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      className={cn("group inline-flex items-center gap-2 font-semibold", className)}
    >
      <span className="site-link">{children}</span>
      <Arrow className="transition-transform duration-200 group-hover:translate-x-[3px]" />
    </Link>
  );
}

/** A number in a sentence's place: big figure, its unit and what it means. */
export function Figure({
  value,
  label,
  dark = false,
}: {
  value: string;
  label: ReactNode;
  dark?: boolean;
}) {
  return (
    <div>
      <p className="t-h2 tabular-nums">{value}</p>
      <p className={cn("mt-2 text-base", dark ? "text-white/70" : "text-site-muted")}>{label}</p>
    </div>
  );
}
