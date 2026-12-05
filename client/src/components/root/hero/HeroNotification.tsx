"use client";

import { EventType } from "@/app/events/create/page";
import axiosInstance from "@/services/axios";
import { useThemeStore } from "@/store/theme";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
const HeroNotification = () => {
  const [event, setEvent] = useState<EventType | null>(null);
  const router = useRouter();
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  useEffect(() => {
    const fetchLatestEvent = async () => {
      try {
        const { data } = await axiosInstance.get("/events/latest", { withCredentials: true });
        if (data?.event) {
          setEvent(data.event);
        }
      } catch (err) {
        setEvent(null);
      }
    };

    fetchLatestEvent();
  }, []);

  return (
    event && (
      <div
        onClick={() => router.push(`/events/${event.slug}`)}
        className={`cursor-target group flex flex-row justify-start items-center backdrop-blur-md w-full sm:w-auto md:w-[320px] lg:w-[350px] h-[92px] gap-x-3.5 p-2.5 rounded-sm transition-all duration-200 ${
          isLight
            ? "bg-white/90 border border-black/15 hover:border-black/30 shadow-sm text-neutral-900"
            : "bg-[#020512]/85 border border-white/12 hover:border-white/30 shadow-[0_4px_20px_rgba(0,0,0,0.5)] text-white"
        }`}
      >
        {/* 9:16 Vertical Flyer / Poster Thumbnail */}
        <div
          className={`h-full aspect-[9/16] shrink-0 overflow-hidden rounded-sm ${
            isLight ? "bg-neutral-200 border border-black/10" : "bg-neutral-900 border border-white/10"
          }`}
        >
          <img
            src={event.banner || "/hero-cosmos.jpeg"}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
            }}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
            alt={event.title}
          />
        </div>

        <div className="flex flex-col justify-between items-start overflow-hidden w-full h-full py-0.5 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="size-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: "var(--accent, #E5383B)" }}
            />
            <span
              className={`text-[10px] uppercase font-display font-medium tracking-wider ${
                isLight ? "text-neutral-600" : "text-neutral-400"
              }`}
            >
              Latest Event
            </span>
          </div>

          <h2
            className={`cursor-target text-xs font-display font-medium uppercase truncate w-full ${
              isLight
                ? "text-neutral-900 group-hover:text-[var(--accent-hover)]"
                : "text-white group-hover:text-[var(--accent-hover)]"
            } transition-colors`}
          >
            {event.title}
          </h2>

          <span
            className={`text-[10px] font-mono truncate w-full ${
              isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
          >
            {event.date}
          </span>
        </div>
      </div>
    )
  );
};

export default HeroNotification;
