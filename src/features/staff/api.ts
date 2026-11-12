import { supabase } from "@/integrations/supabase/client";

export type Membership = {
  restaurantId: string;
  restaurantName: string;
  role: string;
};

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error("Aanmelden mislukt. Controleer je e-mail en wachtwoord.");
}

export const SET_PASSWORD_PATH = "/wachtwoord-instellen";
export const MIN_PASSWORD_LENGTH = 8;

/** Sends a reset mail. Always resolves the same way, so it never reveals whether an account exists. */
export async function requestPasswordReset(email: string): Promise<void> {
  const published = (import.meta.env["VITE_PUBLIC_APP_URL"] as string | undefined)?.trim().replace(/\/+$/, "");
  await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: (published || window.location.origin) + SET_PASSWORD_PATH,
  });
}

/** Error from an expired or already used mail link, read from the URL. */
export function linkErrorFromUrl(): string | null {
  const params = new URLSearchParams(window.location.hash.slice(1) || window.location.search);
  return params.get("error_description") ?? params.get("error");
}

/** Waits until the session from the invite or reset link is available. */
export async function waitForLinkSession(timeoutMs = 4000): Promise<string | null> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const { data } = await supabase.auth.getSession();
    if (data.session) return data.session.user.email ?? "";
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
  const { data } = await supabase.auth.getUser();
  return data.user?.email ?? null;
}

export async function getMyMemberships(): Promise<Membership[]> {
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) return [];
  const { data, error } = await supabase
    .from("restaurant_members")
    .select("role, restaurant_id, restaurants(name)")
    .eq("user_id", userData.user.id);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    restaurantId: row.restaurant_id,
    restaurantName: row.restaurants?.name ?? "",
    role: row.role,
  }));
}
