import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Platform management (Table ReFit team). Runs on the server; the database re-checks
 * is_platform_admin() in every admin RPC, so this check is only the first of two.
 */

const codeOf = (message: string) => (/^[A-Z_]+$/.test(message) ? message : "UNKNOWN");

export const createRestaurantWithOwner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .validator((d: unknown) =>
    z
      .object({
        name: z.string().trim().min(1).max(80),
        ownerEmail: z.string().trim().toLowerCase().email().max(254),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin, error: adminError } = await context.supabase.rpc("is_platform_admin");
    if (adminError || !isAdmin) throw new Error("FORBIDDEN");

    const { findOrInviteUser } = await import("./invite.server");
    const owner = await findOrInviteUser(data.ownerEmail);

    // with the caller's own token: the database checks the platform-admin role again
    const { data: restaurantId, error } = await context.supabase.rpc("admin_create_restaurant", {
      p_name: data.name,
      p_owner_user_id: owner.userId,
    });
    if (error || !restaurantId) throw new Error(codeOf(error?.message ?? ""));
    return { restaurantId, invited: owner.invited };
  });
