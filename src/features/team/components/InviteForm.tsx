import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MemberRole } from "../api";
import { useTeamActions } from "../hooks";
import { ROLE_LABEL, teamErrorText } from "../logic";

export function InviteForm({ restaurantId, roles }: { restaurantId: string; roles: MemberRole[] }) {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<MemberRole>(roles.includes("waiter") ? "waiter" : roles[0]!);
  const { invite } = useTeamActions(restaurantId);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    invite.mutate(
      { email: email.trim(), role },
      {
        onSuccess: (r) => {
          toast.success(
            r.invited
              ? "Uitnodiging verstuurd."
              : "Toegevoegd. Deze persoon heeft al een account en kan meteen aanmelden.",
          );
          setEmail("");
        },
      },
    );
  };

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <h2 className="text-xl font-bold">Iemand uitnodigen</h2>
      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="space-y-2">
          <Label htmlFor="invite-email" className="text-base">
            E-mail
          </Label>
          <Input
            id="invite-email"
            type="email"
            required
            maxLength={254}
            className="h-12 text-base"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="invite-role" className="text-base">
            Rol
          </Label>
          <select
            id="invite-role"
            className="h-12 w-full rounded-xl border border-border bg-background px-3 text-base"
            value={role}
            onChange={(e) => setRole(e.target.value as MemberRole)}
          >
            {roles.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {invite.isError && <p className="text-sm text-destructive">{teamErrorText(invite.error)}</p>}
      <Button type="submit" className="h-12 w-full text-base" disabled={invite.isPending}>
        {invite.isPending ? "Bezig…" : "Uitnodigen"}
      </Button>
      <p className="text-sm text-muted-foreground">
        De persoon krijgt een mail om een wachtwoord te kiezen. Geen mail ontvangen? Laat hem of
        haar op de aanmeldpagina "Wachtwoord vergeten?" gebruiken.
      </p>
    </form>
  );
}
