"use client";

import type { AuthUser } from "@kinweave/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { persistAuthCookie } from "@/lib/cookies";

interface AuthState {
  token: string | null;
  user: AuthUser | null;
  hydrated: boolean;
  setHydrated: (hydrated: boolean) => void;
  setSession: (token: string, user: AuthUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      hydrated: false,
      setHydrated: (hydrated) => set({ hydrated }),
      setSession: (token, user) => {
        persistAuthCookie(token);
        set({ token, user });
      },
      logout: () => {
        persistAuthCookie(null);
        set({ token: null, user: null });
      }
    }),
    {
      name: "kinweave-auth",
      partialize: (state) => ({
        token: state.token,
        user: state.user
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
        persistAuthCookie(state?.token ?? null);
      }
    }
  )
);

