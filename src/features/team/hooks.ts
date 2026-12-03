import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearAccess } from "@/lib/auth";
import {
  currentUserId,
  fetchMembers,
  inviteMember,
  removeMember,
  setMemberRole,
  type MemberRole,
} from "./api";

export const membersKey = (restaurantId: string) => ["dashboard", restaurantId, "members"] as const;

export function useMembers(restaurantId: string) {
  return useQuery({
    queryKey: membersKey(restaurantId),
    queryFn: () => fetchMembers(restaurantId),
  });
}

export function useCurrentUserId() {
  return useQuery({ queryKey: ["auth", "user-id"], queryFn: currentUserId });
}

export function useTeamActions(restaurantId: string) {
  const qc = useQueryClient();
  const onSuccess = () => {
    clearAccess(qc);
    return qc.invalidateQueries({ queryKey: membersKey(restaurantId) });
  };
  return {
    invite: useMutation({
      mutationFn: ({ email, role }: { email: string; role: MemberRole }) =>
        inviteMember(restaurantId, email, role),
      onSuccess,
    }),
    setRole: useMutation({
      mutationFn: ({ memberId, role }: { memberId: string; role: MemberRole }) =>
        setMemberRole(memberId, role),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: (memberId: string) => removeMember(memberId), onSuccess }),
  };
}
