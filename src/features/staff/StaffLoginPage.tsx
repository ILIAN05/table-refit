import { Button } from "@/components/ui/button";
import { LoginForm } from "./LoginForm";
import { useSignOut, useStaffSession } from "./hooks";

const ROLE_LABELS: Record<string, string> = {
  owner: "Eigenaar",
  manager: "Manager",
  waiter: "Ober",
  kitchen: "Keuken",
};

export function StaffLoginPage() {
  const session = useStaffSession();
  const signOut = useSignOut();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6">
        <h1 className="mb-6 text-2xl font-bold text-card-foreground">Personeel aanmelden</h1>
        {session.isLoading ? (
          <p className="text-muted-foreground">Laden…</p>
        ) : session.data?.email ? (
          <div className="space-y-4">
            <p className="text-card-foreground">Aangemeld als {session.data.email}</p>
            {session.data.memberships.length === 0 ? (
              <p className="text-sm text-muted-foreground">Je bent nog niet gekoppeld aan een restaurant.</p>
            ) : (
              <ul className="space-y-2">
                {session.data.memberships.map((m) => (
                  <li key={m.restaurantId} className="rounded-xl bg-secondary p-3 text-secondary-foreground">
                    {m.restaurantName} – {ROLE_LABELS[m.role] ?? m.role}
                  </li>
                ))}
              </ul>
            )}
            <Button variant="outline" className="h-12 w-full" onClick={() => signOut.mutate()}>
              Afmelden
            </Button>
          </div>
        ) : (
          <LoginForm />
        )}
      </div>
    </main>
  );
}
