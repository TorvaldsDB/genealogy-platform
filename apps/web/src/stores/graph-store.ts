"use client";

import { create } from "zustand";

export type GraphLayout = "cose" | "circle" | "breadthfirst";

interface GraphState {
  layout: GraphLayout;
  showLabels: boolean;
  selectedNodeId: string | null;
  searchOpen: boolean;
  setLayout: (layout: GraphLayout) => void;
  toggleLabels: () => void;
  setSelectedNodeId: (id: string | null) => void;
  setSearchOpen: (open: boolean) => void;
}

export const useGraphStore = create<GraphState>((set) => ({
  layout: "cose",
  showLabels: true,
  selectedNodeId: null,
  searchOpen: false,
  setLayout: (layout) => set({ layout }),
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  setSelectedNodeId: (selectedNodeId) => set({ selectedNodeId }),
  setSearchOpen: (searchOpen) => set({ searchOpen })
}));

