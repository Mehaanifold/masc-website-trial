import { create } from "zustand";
import { getTodayDateKey, parseDateKey } from "@/lib/skyCatalog";

export type SkyDateSource = "today" | "event" | "custom";

interface SkyStoreState {
  selectedDate: string;
  eventDate: string | null;
  eventTitle: string | null;
  source: SkyDateSource;
  setCustomDate: (rawDate: string) => void;
  setUpcomingEvent: (rawDate: string | null, title: string | null) => void;
  useEventDate: () => void;
  useTodayDate: () => void;
}

export const useSkyStore = create<SkyStoreState>((set, get) => ({
  selectedDate: getTodayDateKey(),
  eventDate: null,
  eventTitle: null,
  source: "today",

  setCustomDate: (rawDate) => {
    const normalized = parseDateKey(rawDate);
    if (!normalized) return;
    set({ selectedDate: normalized, source: "custom" });
  },

  setUpcomingEvent: (rawDate, title) => {
    const normalized = parseDateKey(rawDate);
    if (!normalized) return;
    const { source } = get();
    set({
      eventDate: normalized,
      eventTitle: title,
      ...(source === "today"
        ? { selectedDate: normalized, source: "event" as const }
        : {}),
    });
  },

  useEventDate: () => {
    const { eventDate } = get();
    if (!eventDate) return;
    set({ selectedDate: eventDate, source: "event" });
  },

  useTodayDate: () => {
    set({ selectedDate: getTodayDateKey(), source: "today" });
  },
}));
