import { ConfirmScreen, MenuScreen, StatusScreen } from "./GuestScreens";
import { KitchenTicket } from "./KitchenBoard";
import type { TicketData } from "./demo-data";

/** The order of one table round, shared by the hero loop and the demo walkthrough. */
export const FLOW_STEPS = 6;

/** What the guest's phone shows at each step of the round. */
export function GuestFlowScreen({ step }: { step: number }) {
  if (step <= 0) return <MenuScreen />;
  if (step === 1) return <MenuScreen cartCount={1} pressed={0} />;
  if (step === 2) return <MenuScreen cartCount={2} pressed={1} />;
  if (step === 3) return <ConfirmScreen />;
  if (step === 4) return <StatusScreen status="Ontvangen" />;
  return <StatusScreen status="In bereiding" />;
}

const ROUND_TICKET: TicketData = {
  table: 4,
  time: "19:42",
  round: 1,
  minutes: 0,
  urgency: "normal",
  items: [
    { qty: 1, name: "Stoofvlees met frietjes" },
    { qty: 1, name: "Steak frites", options: "Saignant, Béarnaise" },
  ],
  action: "Start bereiding",
};

/** The same round on the kitchen screen once it is placed (step 4 on). */
export function FlowTicket({ step, className }: { step: number; className?: string }) {
  if (step < 4) return null;
  const ticket = step >= 5 ? { ...ROUND_TICKET, minutes: 1, action: "Klaar" } : ROUND_TICKET;
  return <KitchenTicket key={step >= 5 ? "prep" : "new"} ticket={ticket} className={className} />;
}
