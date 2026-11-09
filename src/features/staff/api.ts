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
