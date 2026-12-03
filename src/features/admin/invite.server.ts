import { getRequest } from "@tanstack/react-start/server";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { PUBLIC_APP_URL } from "@/lib/app-url";

/**
 * Server-only (service role). Finds an existing account by e-mail or sends a Supabase invite.
 * Callers must check the caller's rights BEFORE calling this, so nobody can make the platform
 * send mails on their behalf.
 */

export const SET_PASSWORD_PATH = "/wachtwoord-instellen";

/** Published address first (like the QR codes), so invite links never point at a preview. */
function appOrigin(): string | null {
  const configured = PUBLIC_APP_URL;
  for (const candidate of [configured, getRequest()?.headers.get("origin")]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol === "https:" || url.hostname === "localhost") return url.origin;
    } catch {
      // ignore and try the next candidate
    }
  }
  return null;
}

export async function findOrInviteUser(
  email: string,
): Promise<{ userId: string; invited: boolean }> {
  const { data: existing, error: findError } = await supabaseAdmin.rpc("admin_find_user_id", {
    p_email: email,
  });
  if (findError) {
    console.error("[invite] admin_find_user_id failed:", findError.message);
    throw new Error("UNKNOWN");
  }
  if (existing) return { userId: existing, invited: false };

  const origin = appOrigin();
  const { data, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(
    email,
    origin ? { redirectTo: origin + SET_PASSWORD_PATH } : undefined,
  );
  if (error || !data.user) {
    console.error("[invite] inviteUserByEmail failed:", error?.message ?? "no user returned");
    throw new Error("INVITE_FAILED");
  }
  return { userId: data.user.id, invited: true };
}
