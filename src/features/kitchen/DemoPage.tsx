import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useStaffSession } from "@/features/staff/hooks";
import { clearAccess } from "@/lib/auth";
import { DEMO_TABLE_TOKENS } from "@/lib/demo";
import { joinDemoRestaurant, KITCHEN_ROLES, type MemberRole } from "./api";

export function DemoPage() {
  const session = useStaffSession();
  const qc = useQueryClient();
  const join = useMutation({
    mutationFn: joinDemoRestaurant,
    onSuccess: () => {
      clearAccess(qc);
      return qc.invalidateQueries({ queryKey: ["staff"] });
    },
  });
  const signedIn = !!session.data?.email;
  const canKitchen = session.data?.memberships.some((m) => KITCHEN_ROLES.includes(m.role as MemberRole)) ?? false;

  return (
    <main className="min-h-screen bg-background px-6 py-8">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-3xl font-bold text-foreground">Demo – Bistro Devil's breath</h1>
        <p className="mt-3 text-muted-foreground">
          Links zie je de gsm van een gast aan tafel 1, rechts de tablet in de keuken. Bestel iets op de gsm en
          kijk hoe het meteen op het keukenscherm verschijnt. Zet in de keuken de status verder en volg live mee op de gsm.
        </p>
        {!session.isLoading && !signedIn && (
          <Button asChild className="mt-5 h-12 px-6 text-base">
            <Link to="/login" search={{ redirect: "/demo" }}>Inloggen voor de keuken</Link>
          </Button>
        )}
        {signedIn && !canKitchen && (
          <Button className="mt-5 h-12 px-6 text-base" disabled={join.isPending} onClick={() => join.mutate()}>
            {join.isPending ? "Bezig…" : "Doe mee als keuken in het demorestaurant"}
          </Button>
        )}
        {join.isError && <p className="mt-2 text-sm text-destructive">Meedoen lukte niet. Probeer opnieuw.</p>}
        <p className="mt-6 text-sm text-muted-foreground">Of open een tafel op je eigen gsm, zoals een gast die de QR-code scant:</p>
        <div className="mx-auto mt-3 grid max-w-md grid-cols-5 gap-2">
          {DEMO_TABLE_TOKENS.map((token, i) => (
            <a key={token} href={`/t/${token}`} target="_blank" rel="noreferrer"
              className="flex h-12 items-center justify-center rounded-xl bg-primary font-semibold text-primary-foreground">
              {i + 1}
            </a>
          ))}
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-start justify-center gap-8">
        <figure className="rounded-[2.5rem] border-[10px] border-secondary bg-secondary shadow-2xl">
          <iframe title="Gast – tafel 1" src="/t/demo-t01" className="h-[720px] w-[360px] rounded-[1.8rem] bg-background" />
          <figcaption className="py-2 text-center text-sm text-secondary-foreground">Gast · tafel 1</figcaption>
        </figure>

        <figure className="rounded-[2rem] border-[14px] border-secondary bg-secondary shadow-2xl">
          <div className="relative h-[492px] w-[720px] overflow-hidden rounded-xl bg-background">
            {signedIn && canKitchen ? (
              <iframe title="Keukenscherm" src="/kitchen" className="absolute left-0 top-0 h-[820px] w-[1200px] origin-top-left scale-[0.6]" />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-muted-foreground">
                {signedIn ? "Doe mee als keuken om het keukenscherm te zien." : "Log in om het keukenscherm te zien."}
              </div>
            )}
          </div>
          <figcaption className="py-2 text-center text-sm text-secondary-foreground">Keuken · tablet</figcaption>
        </figure>
      </div>
    </main>
  );
}
