import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateRestaurant } from "../hooks";
import { adminErrorText } from "../texts";

export function CreateRestaurantDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const create = useCreateRestaurant();

  const close = () => {
    setName("");
    setEmail("");
    create.reset();
    onOpenChange(false);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    create.mutate(
      { name: name.trim(), ownerEmail: email.trim() },
      {
        onSuccess: (r) => {
          toast.success(
            r.invited
              ? `${name.trim()} aangemaakt. De eigenaar kreeg een uitnodigingsmail.`
              : `${name.trim()} aangemaakt. De eigenaar heeft al een account en kan meteen aanmelden.`,
          );
          close();
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : close())}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Nieuw restaurant</DialogTitle>
          <DialogDescription className="text-base">
            De eigenaar krijgt een mail om een wachtwoord te kiezen. Het restaurant start met de
            status "Proef".
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="restaurant-name" className="text-base">
              Naam van de zaak
            </Label>
            <Input
              id="restaurant-name"
              required
              maxLength={80}
              className="h-12 text-base"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="owner-email" className="text-base">
              E-mail van de eigenaar
            </Label>
            <Input
              id="owner-email"
              type="email"
              required
              maxLength={254}
              className="h-12 text-base"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {create.isError && (
            <p className="text-sm text-destructive">{adminErrorText(create.error)}</p>
          )}
          <Button type="submit" className="h-12 w-full text-base" disabled={create.isPending}>
            {create.isPending ? "Bezig…" : "Aanmaken en uitnodigen"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
