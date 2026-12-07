import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/lib/utils";

type Base = {
  id: string;
  label: string;
  error?: string | undefined;
  hint?: string | undefined;
  optional?: boolean | undefined;
  className?: string | undefined;
};

function Label({ id, label, optional }: Pick<Base, "id" | "label" | "optional">) {
  return (
    <label
      htmlFor={id}
      className="mb-2 flex items-baseline justify-between gap-2 text-sm font-semibold"
    >
      {label}
      {optional && <span className="text-[13px] font-normal text-site-muted">optioneel</span>}
    </label>
  );
}

function Message({ id, error, hint }: Pick<Base, "id" | "error" | "hint">) {
  if (error) {
    return (
      <p id={`${id}-msg`} className="mt-1.5 text-sm font-medium text-brand-strong">
        {error}
      </p>
    );
  }
  return hint ? (
    <p id={`${id}-msg`} className="mt-1.5 text-[13px] text-site-muted">
      {hint}
    </p>
  ) : null;
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error || hint ? `${id}-msg` : undefined;

export function TextField({
  id,
  label,
  error,
  hint,
  optional,
  className,
  ...input
}: Base & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        className="site-field"
        {...input}
      />
      <Message id={id} error={error} hint={hint} />
    </div>
  );
}

export function TextArea({
  id,
  label,
  error,
  hint,
  optional,
  className,
  ...input
}: Base & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <Label id={id} label={label} optional={optional} />
      <textarea
        id={id}
        name={id}
        rows={5}
        aria-invalid={!!error}
        aria-describedby={describedBy(id, error, hint)}
        className="site-field min-h-[132px] resize-y"
        {...input}
      />
      <Message id={id} error={error} hint={hint} />
    </div>
  );
}

export function SelectField({
  id,
  label,
  error,
  className,
  children,
  ...select
}: Base & SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <div className={className}>
      <Label id={id} label={label} />
      <div className="relative">
        <select
          id={id}
          name={id}
          aria-invalid={!!error}
          className="site-field appearance-none pr-10"
          {...select}
        >
          {children}
        </select>
        <svg
          aria-hidden
          viewBox="0 0 16 16"
          width="16"
          height="16"
          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
        >
          <path
            d="M4 6l4 4 4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <Message id={id} error={error} />
    </div>
  );
}

export function CheckField({
  id,
  error,
  checked,
  onChange,
  children,
}: {
  id: string;
  error?: string | undefined;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex cursor-pointer items-start gap-3 text-[15px] leading-snug"
      >
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-msg` : undefined}
          className={cn("mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[var(--brand)]")}
        />
        <span>{children}</span>
      </label>
      <Message id={id} error={error} />
    </div>
  );
}
