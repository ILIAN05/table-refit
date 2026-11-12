import { Button } from "@/components/ui/button";
import type { MemberRole, TeamMember } from "../api";
import { ROLE_LABEL } from "../logic";

type Props = {
  member: TeamMember;
  isMe: boolean;
  editable: boolean;
  roles: MemberRole[];
  busy: boolean;
  onRole: (role: MemberRole) => void;
  onRemove: () => void;
};

export function MemberRow({ member, isMe, editable, roles, busy, onRole, onRemove }: Props) {
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="mr-auto min-w-0">
        <p className="truncate text-base font-semibold">
          {member.email} {isMe && <span className="text-muted-foreground">(jij)</span>}
        </p>
        <p className="text-sm text-muted-foreground">
          {member.status === "invited" ? "Uitgenodigd – nog niet aangemeld" : "Actief"}
        </p>
      </div>
      {editable ? (
        <>
          <select
            aria-label={`Rol van ${member.email}`}
            className="h-12 rounded-xl border border-border bg-background px-3 text-base"
            value={member.role}
            disabled={busy}
            onChange={(e) => onRole(e.target.value as MemberRole)}
          >
            {[...new Set([member.role, ...roles])].map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
          <Button variant="outline" className="h-12" disabled={busy} onClick={onRemove}>
            Verwijderen
          </Button>
        </>
      ) : (
        <span className="rounded-xl bg-secondary px-3 py-2 font-semibold text-secondary-foreground">
          {ROLE_LABEL[member.role]}
        </span>
      )}
    </li>
  );
}
