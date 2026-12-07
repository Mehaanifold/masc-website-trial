"use client";

import { useEffect } from "react";
import axiosInstance from "@/services/axios";
import { useSkyStore } from "@/store/sky";
import { useTelescopeSpotlightStore } from "@/store/telescope";
import type { SkyView } from "./ThaneSkyPanorama";

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});
const formatDate = (date: string) => dateFormat.format(new Date(`${date}T21:00:00+05:30`));

const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];

export function DarkSkyControls({ view, resetView }: { view: SkyView; resetView: () => void }) {
  const {
    tonight,
    featuredDate,
    eventDate,
    eventTitle,
    showFeatured,
    refreshTonight,
    setFeaturedDate,
    selectFeatured,
  } = useSkyStore();
  const skyBeamLabel = useTelescopeSpotlightStore((state) => state.skyBeamLabel);

  useEffect(() => {
    refreshTonight();
    const timer = window.setInterval(refreshTonight, 30_000);
    window.addEventListener("focus", refreshTonight);
    const request = new AbortController();
    axiosInstance.get<{ date: string | null }>("/hero-sky", { signal: request.signal })
      .then(({ data }) => setFeaturedDate(data.date))
      .catch(() => {
        if (!request.signal.aborted) setFeaturedDate(null);
      });

    return () => {
      request.abort();
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshTonight);
    };
  }, [refreshTonight, setFeaturedDate]);

  const targetFeaturedDate = featuredDate ?? eventDate;
  const date = showFeatured && targetFeaturedDate ? targetFeaturedDate : tonight;
  const heading = Math.round(view.heading) % 360;
  const direction = directions[Math.round(view.heading / 45) % directions.length];
  const buttonClass = "cursor-target px-1 py-1 text-sky-300 underline-offset-4 hover:text-white hover:underline aria-pressed:text-slate-100 aria-pressed:underline";

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-center font-mono text-[10px] uppercase tracking-widest text-slate-400 sm:mt-5 sm:text-[11px]">
      <span aria-live="polite">Thane sky · {date && `${formatDate(date)} · `}21:00 IST</span>
      <span className="tabular-nums">Facing {direction} ({heading}° / Alt {Math.round(view.elevation)}°)</span>
      {skyBeamLabel && <span className="text-sky-200">Aim: {skyBeamLabel}</span>}
      <span className="hidden sm:inline">Drag sky to explore</span>
      <div className="flex items-center gap-1" role="group" aria-label="Night sky date">
        <button type="button" className={buttonClass} aria-pressed={!showFeatured} onClick={() => selectFeatured(false)}>
          Tonight
        </button>
        {targetFeaturedDate && (
          <button
            type="button"
            className={buttonClass}
            aria-pressed={showFeatured}
            title={!featuredDate && eventTitle ? `Event: ${eventTitle}` : undefined}
            onClick={() => selectFeatured(true)}
          >
            {featuredDate ? "Featured date" : "Event sky"}
          </button>
        )}
      </div>
      <button type="button" onClick={resetView} className="cursor-target px-1 py-1 text-sky-300 hover:underline">
        [ Reset view ]
      </button>
    </div>
  );
}
