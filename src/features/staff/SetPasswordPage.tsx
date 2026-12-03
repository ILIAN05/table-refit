import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearAccess } from "@/lib/auth";
import { linkErrorFromUrl, MIN_PASSWORD_LENGTH, setNewPassword, signOut, waitForLinkSession } from "./api";

type LinkState =
  { status: "checking" } | { status: "ready"; email: string } | { status: "invalid" };

/** Landing page of the invite and reset mails: choose a password, then continue to the login page. */
export function SetPasswordPage() {
  const [link, setLink] = useState<LinkState>({ status: "checking" });
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: setNewPassword,
    onSuccess: async () => {
      clearAccess(qc);
      await qc.invalidateQueries({ queryKey: ["staff"] });
      void navigate({ to: "/login", replace: true });
    },
  });

  useEffect(() => {
    if (linkErrorFromUrl()) return setLink({ status: "invalid" });
    let alive = true;
    void waitForLinkSession().then((email) => {
      if (alive) setLink(email === null ? { status: "invalid" } : { status: "ready", email });
    });
    return () => {
      alive = false;
    };
  }, []);

  const switchAccount = async () => {
    await signOut();
    clearAccess(qc);
    await qc.invalidateQueries({ queryKey: ["staff"] });
    setLink({ status: "invalid" });
  };

  const mismatch = repeat.length > 0 && password !== repeat;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!mismatch) save.mutate(password);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        <h1 className="mb-8 text-4xl font-bold tracking-[-0.035em]">Wachtwoord kiezen</h1>
        {link.status === "checking" && <p className="text-muted-foreground">Link controleren…</p>}
        {link.status === "invalid" && (
          <div className="space-y-4">
            <p className="text-card-foreground">
              Deze link is verlopen of al gebruikt. Vraag op de aanmeldpagina een nieuwe aan via
              "Wachtwoord vergeten?".
            </p>
            <Button asChild className="h-12 w-full">
              <Link to="/login">Naar aanmelden</Link>
            </Button>
          </div>
        )}
        {link.status === "ready" && (
          <form onSubmit={submit} className="space-y-4">
            {link.email && (
              <div className="rounded-2xl bg-secondary p-3.5 text-sm">
                <p className="text-muted-foreground">Je stelt het wachtwoord in voor:</p>
                <p className="font-semibold text-foreground">{link.email}</p>
                <button type="button" onClick={() => void switchAccount()} className="mt-1 text-xs font-semibold underline text-muted-foreground hover:text-foreground">
                  Niet jouw account? Afmelden
                </button>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="new-password">
                Nieuw wachtwoord (min. {MIN_PASSWORD_LENGTH} tekens)
              </Label>
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={MIN_PASSWORD_LENGTH}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-13 text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="repeat-password">Herhaal het wachtwoord</Label>
              <Input
                id="repeat-password"
                type="password"
                autoComplete="new-password"
                required
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
                className="h-13 text-base"
              />
            </div>
            {mismatch && (
              <p className="text-sm text-destructive">De wachtwoorden zijn niet gelijk.</p>
            )}
            {save.error && <p className="text-sm text-destructive">{save.error.message}</p>}
            <Button
              type="submit"
              className="h-14 w-full text-base"
              disabled={save.isPending || mismatch}
            >
              {save.isPending ? "Opslaan…" : "Opslaan en verder"}
            </Button>
          </form>
        )}
      </div>
    </main>
  );
}
