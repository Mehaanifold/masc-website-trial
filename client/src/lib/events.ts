import { cache } from "react";
import axiosInstance from "@/services/axios";
import type { EventType } from "@/app/events/create/page";

export const getEventBySlug = cache(async (slug: string): Promise<EventType | null> => {
  try {
    const { data } = await axiosInstance.get<{ event?: EventType }>(`/events/${slug}`);
    return data?.event ?? null;
  } catch {
    return null;
  }
});
