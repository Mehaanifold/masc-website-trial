import { create } from "zustand";

const thaneCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const getThaneDate = (now = new Date()) => thaneCalendar.format(now);

interface SkyState {
  tonight: string | null;
  featuredDate: string | null;
  showFeatured: boolean;
  refreshTonight: () => void;
  setFeaturedDate: (date: string | null) => void;
  selectFeatured: (showFeatured: boolean) => void;
}

export const useSkyStore = create<SkyState>((set) => ({
  tonight: null,
  featuredDate: null,
  showFeatured: false,
  refreshTonight: () => set({ tonight: getThaneDate() }),
  setFeaturedDate: (featuredDate) => set((state) => ({
    featuredDate,
    showFeatured: Boolean(featuredDate && state.showFeatured),
  })),
  selectFeatured: (showFeatured) => set({ showFeatured }),
}));
