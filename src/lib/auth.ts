import type { QueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Signed-in user from the locally stored session: no extra round trip to the auth server.
 * Only used to decide which screen to show; the database still checks every request (RLS).
 */
export async function getSessionUser() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user ?? null;
}

const ACCESS_KEY = "access";

/**
 * Route access check with a cache: the first visit waits for the check, later visits
 * use the cached answer immediately and refresh it in the background.
 */
export async function cachedAccess<T>(queryClient: QueryClient, screen: string, check: () => Promise<T>): Promise<T> {
  const result = await queryClient.ensureQueryData({
    queryKey: [ACCESS_KEY, screen],
    queryFn: check,
    staleTime: 30_000,
    gcTime: 30 * 60_000,
    revalidateIfStale: true,
  });
  // never cache denied/null access (e.g. brief WiFi blip or just before a role change)
  if (!result) queryClient.removeQueries({ queryKey: [ACCESS_KEY, screen] });
  return result;
}

/** Forget all cached access checks (after signing in or out, or a role/name change). */
export function clearAccess(queryClient: QueryClient) {
  queryClient.removeQueries({ queryKey: [ACCESS_KEY] });
}

/** Clears cached access whenever the signed-in user changes. Returns the unsubscribe function. */
export function clearAccessOnAuthChange(queryClient: QueryClient) {
  let lastUserId: string | null | undefined;
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    const userId = session?.user.id ?? null;
    // Supabase also fires on token refresh and tab focus; only a different user matters.
    if (lastUserId !== undefined && userId !== lastUserId) clearAccess(queryClient);
    lastUserId = userId;
  });
  return () => data.subscription.unsubscribe();
}
