import type { MemberRole, TeamMember } from "./api";

export const ROLE_LABEL: Record<MemberRole, string> = {
  owner: "Eigenaar",
  manager: "Manager",
  waiter: "Ober",
  kitchen: "Keuken",
};

const STAFF_ONLY: MemberRole[] = ["waiter", "kitchen"];
const ALL: MemberRole[] = ["owner", "manager", "waiter", "kitchen"];

/** Roles the signed-in user may hand out (same rule as the database). */
export function assignableRoles(myRole: MemberRole): MemberRole[] {
  if (myRole === "owner") return ALL;
  if (myRole === "manager") return STAFF_ONLY;
  return [];
}

/** Whether the signed-in user may change or remove this member (same rule as the database). */
export function canManage(myRole: MemberRole, member: TeamMember): boolean {
  if (myRole === "owner") return true;
  return myRole === "manager" && STAFF_ONLY.includes(member.role);
}

/** Owners first, then managers, waiters, kitchen; within a role by e-mail. */
export function sortMembers(members: TeamMember[]): TeamMember[] {
  return [...members].sort(
    (a, b) => ALL.indexOf(a.role) - ALL.indexOf(b.role) || a.email.localeCompare(b.email),
  );
}

const ERRORS: Record<string, string> = {
  FORBIDDEN: "Je hebt hiervoor geen rechten.",
  MEMBER_EXISTS: "Deze persoon werkt al in dit restaurant.",
  MEMBER_LIMIT: "Maximaal 50 personeelsleden per restaurant.",
  LAST_OWNER: "Er moet altijd minstens één eigenaar blijven.",
  USER_NOT_FOUND: "Dit account bestaat niet (meer).",
  INVITE_FAILED: "De uitnodiging kon niet verstuurd worden. Controleer het e-mailadres.",
  NOT_FOUND: "Niet gevonden. Herlaad de pagina.",
};

export function teamErrorText(e: unknown): string {
  const message = e instanceof Error ? e.message : "";
  if (message.startsWith("Unauthorized")) return "Je sessie is verlopen. Meld je opnieuw aan.";
  return ERRORS[message] ?? "Er ging iets mis. Probeer opnieuw.";
}
