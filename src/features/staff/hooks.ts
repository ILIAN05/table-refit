import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isPlatformAdmin } from "@/features/admin/api";
import { clearAccess } from "@/lib/auth";
import { getCurrentUserEmail, getMyMemberships, signIn, signOut } from "./api";

const sessionKey = ["staff", "session"] as const;

export function useStaffSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      const email = await getCurrentUserEmail();
      const [memberships, isAdmin] = email ? await Promise.all([getMyMemberships(), isPlatformAdmin()]) : [[], false];
      return { email, memberships, isAdmin };
    },
  });
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => signIn(email, password),
    onSuccess: () => {
      clearAccess(qc);
      return qc.invalidateQueries({ queryKey: sessionKey });
    },
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      clearAccess(qc);
      return qc.invalidateQueries({ queryKey: sessionKey });
    },
  });
}
