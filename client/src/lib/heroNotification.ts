import axiosInstance from "@/services/axios";
import { EventType } from "@/app/events/create/page";
import { Blog } from "@/app/blogs/[slug]/page";

export type HeroNotificationItem = {
  kind: "event" | "blogOfMonth";
  title: string;
  subtitle: string;
  banner: string;
  href: string;
};

const getTodayDateKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isUpcomingEvent = (dateStr?: string): boolean => {
  if (!dateStr) return false;
  const trimmed = dateStr.trim();
  const isoPrefix = /^\d{4}-\d{2}-\d{2}/.test(trimmed) ? trimmed.slice(0, 10) : null;
  const todayKey = getTodayDateKey();

  if (isoPrefix) {
    return isoPrefix >= todayKey;
  }

  const parsed = Date.parse(trimmed);
  if (Number.isNaN(parsed)) return false;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return parsed >= startOfToday.getTime();
};

/**
 * Fetches the soonest upcoming public event; if none exists, falls back
 * to the latest Blog of the Month so the hero/nav notification stays active.
 */
export const fetchHeroNotificationItem = async (): Promise<HeroNotificationItem | null> => {
  try {
    const { data } = await axiosInstance.get<{ events?: EventType[] }>("/events");
    const events = Array.isArray(data?.events) ? data.events : [];
    const upcomingEvents = events
      .filter((ev) => ev.isPublic !== false && isUpcomingEvent(ev.date))
      .sort((a, b) => a.date.localeCompare(b.date));

    if (upcomingEvents.length > 0) {
      const nextEvent = upcomingEvents[0];
      return {
        kind: "event",
        title: nextEvent.title,
        subtitle: nextEvent.date,
        banner: nextEvent.banner || "/hero-cosmos.jpeg",
        href: `/events/${nextEvent.slug}`,
      };
    }
  } catch {
    // Fall through to Blog of the Month fallback
  }

  try {
    const { data } = await axiosInstance.get<{ blogs?: Blog[] }>("/blogs/blogs-of-month");
    const featuredBlog = data?.blogs?.[0];
    if (featuredBlog) {
      return {
        kind: "blogOfMonth",
        title: featuredBlog.title,
        subtitle: featuredBlog.writtenBy ? `By ${featuredBlog.writtenBy}` : "Featured Read",
        banner: featuredBlog.bannerUrl || "/hero-cosmos.jpeg",
        href: `/blogs/${featuredBlog.slug}`,
      };
    }
  } catch {
    // No fallback available
  }

  return null;
};
