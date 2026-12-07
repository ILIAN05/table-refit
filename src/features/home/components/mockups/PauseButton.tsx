import { cn } from "@/lib/utils";

/** Play/pause for a moving mock-up (anything that moves longer than five seconds gets one). */
export function PauseButton({
  paused,
  onToggle,
  className,
}: {
  paused: boolean;
  onToggle: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={paused}
      className={cn(
        "site-focus flex h-11 w-11 items-center justify-center rounded-full bg-white text-foreground ring-1 ring-site-line transition-transform hover:-translate-y-px active:scale-95",
        className,
      )}
    >
      <span className="sr-only">{paused ? "Animatie afspelen" : "Animatie pauzeren"}</span>
      <svg aria-hidden viewBox="0 0 16 16" width="14" height="14">
        {paused ? (
          <path d="M4.5 2.8v10.4L13 8z" fill="currentColor" />
        ) : (
          <path d="M4 2.5h2.6v11H4zM9.4 2.5H12v11H9.4z" fill="currentColor" />
        )}
      </svg>
    </button>
  );
}
