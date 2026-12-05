import { create } from "zustand";

// Shared zero-latency telescope angle store for 60fps synchronization
// Default resting angle: -142 deg (-2.478367538 rad)
let currentTelescopeAngleRad = (-142 * Math.PI) / 180;

export const setTelescopeAngleDeg = (deg: number) => {
  currentTelescopeAngleRad = (deg * Math.PI) / 180;
};

export const getTelescopeAngleRad = (): number => {
  return currentTelescopeAngleRad;
};

interface TelescopeSpotlightStore {
  spotlightTarget: string | null;
  setSpotlightTarget: (target: string | null) => void;
}

export const useTelescopeSpotlightStore = create<TelescopeSpotlightStore>((set) => ({
  spotlightTarget: null,
  setSpotlightTarget: (target) => set({ spotlightTarget: target }),
}));
