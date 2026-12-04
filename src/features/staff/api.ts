import { supabase } from "@/integrations/supabase/client";
import { getSessionUser } from "@/lib/auth";
import { PUBLIC_APP_URL } from "@/lib/app-url";

export type Membership = {
  restaurantId: string;
  restaurantName: string;
  role: string;
  isDemo: boolean;
};

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw new Error("Aanmelden mislukt. Controleer je e-mail en wachtwoord.");
}

export const SET_PASSWORD_PATH = "/wachtwoord-instellen";
export const MIN_PASSWORD_LENGTH = 8;

/** Sends a reset mail. Always resolves the same way, so it never reveals whether an account exists. */
export async function requestPasswordReset(email: string): Promise<void> {
  const published = PUBLIC_APP_URL;
  await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: (published || window.location.origin) + SET_PASSWORD_PATH,
  });
}

/** Error from an expired or already used mail link, read from both hash and query string. */
export function linkErrorFromUrl(): string | null {
  for (const raw of [window.location.hash.slice(1), window.location.search.slice(1)]) {
    if (!raw) continue;
    const params = new URLSearchParams(raw);
    const err = params.get("error_description") ?? params.get("error");
    if (err) return err;
  }
  return null;
}

function hasPendingAuthTokenInUrl(): boolean {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const search = new URLSearchParams(window.location.search.slice(1));
  return hash.has("access_token") || search.has("code");
}

/** Waits until the session from the invite or reset link is available (without grabbing a prior session mid-exchange). */
export async function waitForLinkSession(timeoutMs = 8000): Promise<string | null> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (!hasPendingAuthTokenInUrl()) {
      const { data } = await supabase.auth.getSession();
      if (data.session) return data.session.user.email ?? "";
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  return null;
}

export async function setNewPassword(password: string): Promise<void> {
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error("Kies een wachtwoord van minstens 8 tekens.");
  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    if (/should be different|same/i.test(error.message)) throw new Error("Kies een ander wachtwoord dan je vorige.");
    if (/weak|pwned|leaked/i.test(error.message)) throw new Error("Dit wachtwoord is te zwak of gelekt. Kies een ander.");
    throw new Error("Wachtwoord opslaan mislukt. Vraag een nieuwe link aan.");
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut();
}

export async function getCurrentUserEmail(): Promise<string | null> {
  return (await getSessionUser())?.email ?? null;
}

export async function getMyMemberships(): Promise<Membership[]> {
  const user = await getSessionUser();
  if (!user) return [];
  const { data, error } = await supabase
    .from("restaurant_members")
    .select("role, restaurant_id, restaurants(name, is_demo)")
    .eq("user_id", user.id);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    restaurantId: row.restaurant_id,
    restaurantName: row.restaurants?.name ?? "",
    role: row.role,
    isDemo: Boolean(row.restaurants?.is_demo),
  }));
}
