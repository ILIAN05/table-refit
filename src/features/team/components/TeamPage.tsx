import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog, type ConfirmRequest } from "@/features/dashboard/components/ConfirmDialog";
import { useDashboard } from "@/features/dashboard/hooks";
import type { TeamMember } from "../api";
import { useCurrentUserId, useMembers, useTeamActions } from "../hooks";
import { assignableRoles, canManage, ROLE_LABEL, sortMembers, teamErrorText } from "../logic";
import { InviteForm } from "./InviteForm";
import { MemberRow } from "./MemberRow";

export function TeamPage() {
  const { current } = useDashboard();
  const members = useMembers(current.id);
  const me = useCurrentUserId();
  const { setRole, remove } = useTeamActions(current.id);
  const [confirm, setConfirm] = useState<ConfirmRequest>(null);
  const roles = assignableRoles(current.role);
  const sorted = useMemo(() => sortMembers(members.data ?? []), [members.data]);
  const onError = (e: unknown) => toast.error(teamErrorText(e));

  const askRemove = (m: TeamMember) =>
    setConfirm({
      title: "Personeelslid verwijderen?",
      description: `${m.email} (${ROLE_LABEL[m.role]}) heeft daarna geen toegang meer tot ${current.name}.`,
      confirmLabel: "Verwijderen",
      onConfirm: () =>
        remove.mutate(m.id, { onSuccess: () => toast.success("Verwijderd"), onError }),
    });

  return (
    <div className="space-y-6">
      <InviteForm restaurantId={current.id} roles={roles} />
      <section className="space-y-3">
        <h2 className="text-xl font-bold">Personeel</h2>
        {members.isPending && <p className="text-muted-foreground">Laden…</p>}
        {members.isError && <p className="text-destructive">{teamErrorText(members.error)}</p>}
        <ul className="space-y-3">
          {sorted.map((m) => (
            <MemberRow
              key={m.id}
              member={m}
              isMe={m.user_id === me.data}
              editable={canManage(current.role, m)}
              roles={roles}
              busy={setRole.isPending || remove.isPending}
              onRole={(role) =>
                setRole.mutate(
                  { memberId: m.id, role },
                  { onSuccess: () => toast.success("Rol aangepast"), onError },
                )
              }
              onRemove={() => askRemove(m)}
            />
          ))}
        </ul>
      </section>
      <ConfirmDialog request={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}
