import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Invite a staff member. The rights are checked before any mail is sent; add_restaurant_member
 * checks them again in the database.
 */

const ROLES = ["owner", "manager", "waiter", "kitchen"] as const;
const codeOf = (message: string) => (/^[A-Z_]+$/.test(message) ? message : "UNKNOWN");

export const inviteTeamMember = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        restaurantId: z.string().uuid(),
        email: z.string().trim().toLowerCase().email().max(254),
        role: z.enum(ROLES),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const allowed: (typeof ROLES)[number][] =
      data.role === "waiter" || data.role === "kitchen" ? ["owner", "manager"] : ["owner"];
    const { data: hasRole, error: roleError } = await context.supabase.rpc("has_role", {
      _restaurant_id: data.restaurantId,
      _roles: allowed,
    });
    if (roleError || !hasRole) throw new Error("FORBIDDEN");

    const { findOrInviteUser } = await import("@/features/admin/invite.server");
    const user = await findOrInviteUser(data.email);

    const { error } = await context.supabase.rpc("add_restaurant_member", {
      p_restaurant_id: data.restaurantId,
      p_user_id: user.userId,
      p_role: data.role,
    });
    if (error) throw new Error(codeOf(error.message));
    return { invited: user.invited };
  });
