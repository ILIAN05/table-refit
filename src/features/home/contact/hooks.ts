import { useMutation } from "@tanstack/react-query";
import { sendContactMessage } from "./api";

export function useSendContact() {
  return useMutation({ mutationFn: sendContactMessage });
}
