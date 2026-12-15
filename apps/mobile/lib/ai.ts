import { customFetch } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";

/** AI chat and free-text translation appear only when the server has an AI key. */
export function useAiEnabled(): boolean {
  const { data } = useQuery({
    queryKey: ["/api/config"],
    queryFn: ({ signal }) => customFetch<{ aiEnabled: boolean }>("/api/config", { signal }),
    staleTime: Infinity,
  });
  return data?.aiEnabled ?? false;
}
