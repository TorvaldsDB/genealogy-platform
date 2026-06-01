"use client";

import { ThemeProvider } from "next-themes";
import { cacheExchange, createClient, fetchExchange, Provider as UrqlProvider } from "urql";
import { useMemo } from "react";
import { useAuthStore } from "@/stores/auth-store";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/graphql";

export function Providers({ children }: { children: React.ReactNode }) {
  const token = useAuthStore((state) => state.token);

  const client = useMemo(
    () =>
      createClient({
        url: apiUrl,
        exchanges: [cacheExchange, fetchExchange],
        fetchOptions: (): RequestInit => {
          const headers: Record<string, string> = {};
          if (token) {
            headers.authorization = `Bearer ${token}`;
          }

          return { headers };
        }
      }),
    [token]
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <UrqlProvider value={client}>{children}</UrqlProvider>
    </ThemeProvider>
  );
}
