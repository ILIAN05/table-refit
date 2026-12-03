import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { GuestError } from "../api";
import { useServiceRequest } from "../hooks";
import { errorText } from "../i18n-data";
import type { PaymentPreference, ServiceType } from "../types";
import { useLang } from "../useGuestLang";

const COOLDOWN_MS = 120_000;
const cooldownKey = (token: string, type: ServiceType) => `tablerefit:cooldown:${token}:${type}`;

function useCooldown(token: string, type: ServiceType) {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    try {
      setUntil(Number(window.localStorage.getItem(cooldownKey(token, type)) ?? 0));
    } catch {
      setUntil(0);
    }
    setNow(Date.now());
  }, [token, type]);
  useEffect(() => {
    if (until <= Date.now()) return;
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      if (t >= until) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [until]);
  const start = () => {
    const u = Date.now() + COOLDOWN_MS;
    try {
      window.localStorage.setItem(cooldownKey(token, type), String(u));
    } catch {
      // ignore restricted storage
    }
    setUntil(u);
    setNow(Date.now());
  };
  return { secondsLeft: Math.max(0, Math.ceil((until - now) / 1000)), start };
}

export function ServiceButtons({ token }: { token: string }) {
  const { t } = useLang();
  const [dialog, setDialog] = useState<ServiceType | null>(null);
  const waiter = useCooldown(token, "call_waiter");
  const bill = useCooldown(token, "request_bill");
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <ServiceButton label={t.callWaiter} seconds={waiter.secondsLeft} onClick={() => setDialog("call_waiter")} />
        <ServiceButton label={t.requestBill} seconds={bill.secondsLeft} onClick={() => setDialog("request_bill")} />
      </div>
      <ServiceDialog token={token} type={dialog} onClose={() => setDialog(null)}
        onSent={(type) => (type === "call_waiter" ? waiter.start() : bill.start())} />
    </>
  );
}

function ServiceButton({ label, seconds, onClick }: { label: string; seconds: number; onClick: () => void }) {
  const { t } = useLang();
  return (
    <button type="button" onClick={onClick} disabled={seconds > 0}
      className="flex min-h-12 flex-col items-center justify-center rounded-full bg-secondary px-2 py-1 text-[15px] font-semibold text-secondary-foreground disabled:opacity-50">
      {label}
      {seconds > 0 && <span className="text-xs font-normal text-muted-foreground">{t.waitSeconds.replace("{s}", String(seconds))}</span>}
    </button>
  );
}

function ServiceDialog({ token, type, onClose, onSent }: { token: string; type: ServiceType | null; onClose: () => void; onSent: (t: ServiceType) => void }) {
  const { lang, t } = useLang();
  const [payment, setPayment] = useState<PaymentPreference | null>(null);
  const mutation = useServiceRequest(token);

  useEffect(() => setPayment(null), [type]);

  const send = () => {
    if (!type) return;
    mutation.mutate(
      { type, payment: type === "request_bill" ? payment : null },
      {
        onSuccess: () => { toast.success(t.requestSent); onSent(type); onClose(); },
        onError: (err) => {
          const code = err instanceof GuestError ? err.code : "UNKNOWN";
          toast.error(errorText(code, null, lang));
          if (code === "COOLDOWN") { onSent(type); onClose(); }
        },
      },
    );
  };

  return (
    <Dialog open={!!type} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>{type === "request_bill" ? t.requestBill : t.callWaiter}</DialogTitle>
          <DialogDescription>{type === "request_bill" ? t.requestBillConfirm : t.callWaiterConfirm}</DialogDescription>
        </DialogHeader>
        {type === "request_bill" && (
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">{t.paymentQuestion}</p>
            <div className="grid grid-cols-2 gap-2">
              {(["cash", "card"] as const).map((p) => (
                <button key={p} type="button" aria-pressed={payment === p} onClick={() => setPayment(payment === p ? null : p)}
                  className={`h-12 rounded-full font-semibold ${payment === p ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}>
                  {t[p]}
                </button>
              ))}
            </div>
          </div>
        )}
        <DialogFooter className="flex-row gap-2">
          <Button variant="outline" className="h-12 flex-1" disabled={mutation.isPending} onClick={onClose}>{t.cancel}</Button>
          <Button className="h-12 flex-1" disabled={mutation.isPending} onClick={send}>
            {mutation.isPending ? t.sending : t.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
