import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { useSignIn } from "./hooks";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgot, setForgot] = useState(false);
  const signIn = useSignIn();

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    signIn.mutate({ email, password });
  }

  if (forgot) return <ForgotPasswordForm onBack={() => setForgot(false)} />;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="email">E-mail</Label>
        <Input id="email" type="email" autoComplete="email" required value={email}
          onChange={(e) => setEmail(e.target.value)} className="h-12" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Wachtwoord</Label>
        <Input id="password" type="password" autoComplete="current-password" required value={password}
          onChange={(e) => setPassword(e.target.value)} className="h-12" />
      </div>
      {signIn.error && <p className="text-sm text-destructive">{signIn.error.message}</p>}
      <Button type="submit" className="h-12 w-full text-base" disabled={signIn.isPending}>
        {signIn.isPending ? "Bezig…" : "Aanmelden"}
      </Button>
      <button type="button" onClick={() => setForgot(true)}
        className="h-12 w-full text-sm text-muted-foreground underline underline-offset-4">
        Wachtwoord vergeten?
      </button>
    </form>
  );
}
