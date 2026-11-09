import { useEffect } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LoginForm } from "./LoginForm";
import { useSignOut, useStaffSession } from "./hooks";

export type LoginRedirect = "/kitchen" | "/demo";

const ROLE_LABELS: Record<string, string> = {
  owner: "Eigenaar",
  manager: "Manager",
  waiter: "Ober",
  kitchen: "Keuken",
};
const KITCHEN_ROLES = ["owner", "manager", "kitchen"];

export function StaffLoginPage({ redirectTo }: { redirectTo?: LoginRedirect | undefined }) {
  const session = useStaffSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const canKitchen = session.data?.memberships.some((m) => KITCHEN_ROLES.includes(m.role)) ?? false;

  // after signing in, go back where the user came from (only if allowed, to avoid a redirect loop)
  useEffect(() => {
    if (!session.data?.email || !redirectTo) return;
    if (redirectTo === "/demo" || canKitchen) void navigate({ to: redirectTo, replace: true });
  }, [session.data?.email, redirectTo, canKitchen, navigate]);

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
            {redirectTo === "/kitchen" && !canKitchen && (
              <p className="text-sm text-destructive">Voor het keukenscherm heb je de rol keuken, manager of eigenaar nodig.</p>
            )}
            {canKitchen && (
              <Button asChild className="h-12 w-full">
                <Link to="/kitchen">Naar keukenscherm</Link>
              </Button>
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
