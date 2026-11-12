import { useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LoginForm } from "./LoginForm";
import { useSignOut, useStaffSession } from "./hooks";

export type LoginRedirect = "/kitchen" | "/demo" | "/staff" | "/dashboard" | "/admin";

const ROLE_LABELS: Record<string, string> = {
  owner: "Eigenaar",
  manager: "Manager",
  waiter: "Ober",
  kitchen: "Keuken",
};
const KITCHEN_ROLES = ["owner", "manager", "kitchen"];
const STAFF_ROLES = ["owner", "manager", "waiter"];

export function StaffLoginPage({ redirectTo }: { redirectTo?: LoginRedirect | undefined }) {
  const session = useStaffSession();
  const signOut = useSignOut();
  const navigate = useNavigate();
  const canKitchen = session.data?.memberships.some((m) => KITCHEN_ROLES.includes(m.role)) ?? false;

  const canDashboard = session.data?.memberships.some((m) => m.role === "owner" || m.role === "manager") ?? false;
  const canStaff = session.data?.memberships.some((m) => STAFF_ROLES.includes(m.role)) ?? false;
  const isAdmin = session.data?.isAdmin ?? false;
  // remember whether the user arrived signed out, so we only auto-redirect right after signing in
  const arrivedSignedOut = useRef(false);
  if (session.data && !session.data.email) arrivedSignedOut.current = true;

  // after signing in: requested page if allowed, else staff view (waiter/manager/owner) or kitchen
  useEffect(() => {
    if (!session.data?.email) return;
    let target: LoginRedirect | null = null;
    if (redirectTo === "/demo") target = "/demo";
    else if (redirectTo === "/kitchen" && canKitchen) target = "/kitchen";
    else if (redirectTo === "/staff" && canStaff) target = "/staff";
    else if (redirectTo === "/dashboard" && canDashboard) target = "/dashboard";
    else if (redirectTo === "/admin" && isAdmin) target = "/admin";
    else if (redirectTo || arrivedSignedOut.current)
      target = canStaff ? "/staff" : canKitchen ? "/kitchen" : isAdmin ? "/admin" : null;
    if (target) void navigate({ to: target, replace: true });
  }, [session.data?.email, redirectTo, canKitchen, canStaff, canDashboard, isAdmin, navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6">
        <h1 className="mb-6 text-2xl font-bold text-card-foreground">Personeel aanmelden</h1>
        {session.isLoading ? (
          <p className="text-muted-foreground">Laden…</p>
        ) : session.data?.email ? (
          <div className="space-y-4">
            <p className="text-card-foreground">Aangemeld als {session.data.email}</p>
            {session.data.memberships.length === 0 && !isAdmin ? (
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
            {isAdmin && (
              <Button asChild className="h-12 w-full">
                <Link to="/admin">Naar platformbeheer</Link>
              </Button>
            )}
            {canDashboard && (
              <Button asChild className="h-12 w-full">
                <Link to="/dashboard">Naar dashboard</Link>
              </Button>
            )}
            {canStaff && (
              <Button asChild className="h-12 w-full">
                <Link to="/staff">Naar zaaloverzicht</Link>
              </Button>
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
