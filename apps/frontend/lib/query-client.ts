import { QueryClient } from "@tanstack/react-query";

let browserQueryClient: QueryClient | undefined;

/** One QueryClient per browser tab; a fresh one per request on the server. */
export function getQueryClient(): QueryClient {
  const make = () =>
    new QueryClient({
      defaultOptions: {
        queries: { staleTime: 60_000, refetchOnWindowFocus: false },
      },
    });

  if (typeof window === "undefined") return make();
  browserQueryClient ??= make();
  return browserQueryClient;
}
