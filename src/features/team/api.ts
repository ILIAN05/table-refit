import { supabase } from "@/integrations/supabase/client";
import { getSessionUser } from "@/lib/auth";
import type { Database } from "@/integrations/supabase/types";
import { inviteTeamMember } from "./team.functions";

export type MemberRole = Database["public"]["Enums"]["member_role"];

export type TeamMember = {
  id: string;
  user_id: string;
  email: string;
  role: MemberRole;
  created_at: string;
  status: "invited" | "active";
};

function check(error: { message: string } | null) {
  if (error) throw new Error(/^[A-Z_]+$/.test(error.message) ? error.message : "UNKNOWN");
}

export async function fetchMembers(restaurantId: string): Promise<TeamMember[]> {
  const { data, error } = await supabase.rpc("get_restaurant_members", {
    p_restaurant_id: restaurantId,
  });
  check(error);
  return (data ?? []) as unknown as TeamMember[];
}

export async function currentUserId(): Promise<string | null> {
  return (await getSessionUser())?.id ?? null;
}

export async function setMemberRole(memberId: string, role: MemberRole) {
  const { error } = await supabase.rpc("set_member_role", { p_member_id: memberId, p_role: role });
  check(error);
}

export async function removeMember(memberId: string) {
  const { error } = await supabase.rpc("remove_restaurant_member", { p_member_id: memberId });
  check(error);
}

export const inviteMember = (restaurantId: string, email: string, role: MemberRole) =>
  inviteTeamMember({ data: { restaurantId, email, role } });
