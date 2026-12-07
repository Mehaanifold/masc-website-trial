import { create } from "zustand";

const thaneCalendar = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export const getThaneDate = (now = new Date()) => thaneCalendar.format(now);

/** Normalizes an ISO or human-readable date string into a YYYY-MM-DD key in Asia/Kolkata. */
export function parseThaneDateKey(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) {
    const candidate = isoMatch[1];
    const check = new Date(`${candidate}T21:00:00+05:30`);
    if (!Number.isNaN(check.getTime()) && getThaneDate(check) === candidate) {
      return candidate;
    }
  }

  const parsedMs = Date.parse(trimmed);
  if (Number.isNaN(parsedMs)) return null;
  return getThaneDate(new Date(parsedMs));
}

interface SkyState {
  tonight: string | null;
  featuredDate: string | null;
  featuredLoaded: boolean;
  eventDate: string | null;
  eventTitle: string | null;
  showFeatured: boolean;
  manualSelection: boolean;
  refreshTonight: () => void;
  setFeaturedDate: (date: string | null) => void;
  setUpcomingEvent: (rawDate: string | null, title: string | null) => void;
  selectFeatured: (showFeatured: boolean) => void;
}

export const useSkyStore = create<SkyState>((set) => ({
  tonight: null,
  featuredDate: null,
  featuredLoaded: false,
  eventDate: null,
  eventTitle: null,
  showFeatured: false,
  manualSelection: false,
  refreshTonight: () => set({ tonight: getThaneDate() }),
  setFeaturedDate: (featuredDate) => set((state) => {
    const effective = featuredDate ?? state.eventDate;
    const autoSelectEvent = !state.manualSelection && !featuredDate && Boolean(state.eventDate);
    return {
      featuredDate,
      featuredLoaded: true,
      showFeatured: autoSelectEvent || Boolean(effective && state.showFeatured),
    };
  }),
  setUpcomingEvent: (rawDate, eventTitle) => set((state) => {
    const eventDate = parseThaneDateKey(rawDate);
    const effective = state.featuredDate ?? eventDate;
    const autoSelectEvent = state.featuredLoaded && !state.featuredDate && Boolean(eventDate) && !state.manualSelection;
    return {
      eventDate,
      eventTitle: eventDate ? eventTitle : null,
      showFeatured: autoSelectEvent || Boolean(effective && state.showFeatured),
    };
  }),
  selectFeatured: (showFeatured) => set({ showFeatured, manualSelection: true }),
}));
