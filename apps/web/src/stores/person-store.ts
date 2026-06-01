"use client";

import type { Person } from "@kinweave/types";
import { create } from "zustand";

interface PersonState {
  recentPersons: Person[];
  rememberPersons: (persons: Person[]) => void;
}

export const usePersonStore = create<PersonState>((set) => ({
  recentPersons: [],
  rememberPersons: (persons) => set({ recentPersons: persons.slice(0, 6) })
}));

