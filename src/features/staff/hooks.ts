import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getCurrentUserEmail, getMyMemberships, signIn, signOut } from "./api";

const sessionKey = ["staff", "session"] as const;

export function useStaffSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: async () => {
      const email = await getCurrentUserEmail();
      const memberships = email ? await getMyMemberships() : [];
      return { email, memberships };
    },
  });
}

export function useSignIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => signIn(email, password),
    onSuccess: () => qc.invalidateQueries({ queryKey: sessionKey }),
  });
}

export function useSignOut() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => qc.invalidateQueries({ queryKey: sessionKey }),
  });
}
