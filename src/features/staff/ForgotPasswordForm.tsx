import { useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "./api";

export function ForgotPasswordForm({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState("");
  const reset = useMutation({ mutationFn: requestPasswordReset });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    reset.mutate(email);
  };

  if (reset.isSuccess) {
    return (
      <div className="space-y-4">
        <p className="text-card-foreground">
          Als er een account bestaat voor {email}, krijg je binnen enkele minuten een mail met een
          link om een nieuw wachtwoord te kiezen. Kijk ook bij je spam.
        </p>
        <Button variant="outline" className="h-12 w-full" onClick={onBack}>
          Terug naar aanmelden
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Vul je e-mailadres in. Je krijgt een link om een (nieuw) wachtwoord te kiezen.
      </p>
      <div className="space-y-2">
        <Label htmlFor="reset-email">E-mail</Label>
        <Input
          id="reset-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-13 text-base"
        />
      </div>
      <Button type="submit" className="h-14 w-full text-base" disabled={reset.isPending}>
        {reset.isPending ? "Bezig…" : "Link versturen"}
      </Button>
      <Button type="button" variant="ghost" className="h-12 w-full" onClick={onBack}>
        Terug naar aanmelden
      </Button>
    </form>
  );
}
