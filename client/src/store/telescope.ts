import { create } from "zustand";

// Shared zero-latency telescope angle store for 60fps synchronization
let currentTelescopeAngleRad = (-115 * Math.PI) / 180;

export const setTelescopeAngleDeg = (deg: number) => {
  currentTelescopeAngleRad = (deg * Math.PI) / 180;
};

export const getTelescopeAngleRad = (): number => {
  return currentTelescopeAngleRad;
};

export interface ParticleClusterTarget {
  clientX: number;
  clientY: number;
  updatedAt: number;
}

let particleClusterTarget: ParticleClusterTarget | null = null;

export const setParticleClusterTarget = (target: ParticleClusterTarget | null) => {
  particleClusterTarget = target;
};

export const getParticleClusterTarget = (): ParticleClusterTarget | null => particleClusterTarget;

export interface SkyTourStop {
  id: string;
  label: string;
  clientX: number;
  clientY: number;
}

let skyTourStops: SkyTourStop[] = [];

export const setSkyTourStops = (stops: SkyTourStop[]) => {
  skyTourStops = stops;
};

export const getSkyTourStops = (): SkyTourStop[] => skyTourStops;

const GLINT_DURATION_MS = 650;
let lastGlintAt = 0;

export const triggerTelescopeGlint = () => {
  lastGlintAt = typeof performance !== "undefined" ? performance.now() : Date.now();
};

/** Returns 0..1 progress of the active lock-on glint, or 0 when idle. */
export const getTelescopeGlintProgress = (): number => {
  if (!lastGlintAt) return 0;
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  const elapsed = now - lastGlintAt;
  if (elapsed < 0 || elapsed >= GLINT_DURATION_MS) return 0;
  return elapsed / GLINT_DURATION_MS;
};

interface TelescopeSpotlightStore {
  spotlightTarget: string | null;
  setSpotlightTarget: (target: string | null) => void;
  skyBeamLabel: string | null;
  setSkyBeamLabel: (label: string | null) => void;
}

export const useTelescopeSpotlightStore = create<TelescopeSpotlightStore>((set) => ({
  spotlightTarget: null,
  setSpotlightTarget: (target) => set({ spotlightTarget: target }),
  skyBeamLabel: null,
  setSkyBeamLabel: (label) => set({ skyBeamLabel: label }),
}));
