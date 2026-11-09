import type { ReactNode } from "react";

export function FullScreenMessage({ title, text, icon, children }: { title: string; text: string; icon: string; children?: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-8 text-center">
      <div className="text-6xl" aria-hidden>{icon}</div>
      <h1 className="text-2xl font-bold text-foreground">{title}</h1>
      <p className="max-w-sm text-base text-muted-foreground">{text}</p>
      {children}
    </main>
  );
}
