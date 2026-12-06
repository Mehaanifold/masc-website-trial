"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useThemeStore } from "@/store/theme";
import { useSkyStore } from "@/store/sky";
import {
  getLocalSiderealDegForDate,
  getSeasonalMessierForLst,
  getVisibleConstellationsForDate,
} from "@/lib/skyCatalog";

const SEASON_PRESETS = [
  { label: "Winter", date: "2026-12-21" },
  { label: "Spring", date: "2027-03-21" },
  { label: "Summer", date: "2027-06-21" },
  { label: "Autumn", date: "2026-09-22" },
] as const;

const formatShortDate = (dateKey: string): string => {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return dateKey;
  const dt = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return dt.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const DarkSkyControls: React.FC = () => {
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const {
    selectedDate,
    eventDate,
    eventTitle,
    source,
    setCustomDate,
    useEventDate,
    useTodayDate,
  } = useSkyStore();

  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    if (useSkyStore.getState().source === "today") {
      useSkyStore.getState().useTodayDate();
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const visibleList = useMemo(
    () => getVisibleConstellationsForDate(selectedDate),
    [selectedDate]
  );

  const messierTarget = useMemo(
    () => getSeasonalMessierForLst(getLocalSiderealDegForDate(selectedDate)),
    [selectedDate]
  );

  if (!mounted || isLight) return null;

  const badgeText =
    source === "event" ? "EVENT SKY" : source === "custom" ? "CUSTOM" : "TONIGHT";

  return (
    <div
      ref={panelRef}
      className="relative flex justify-center items-center order-first md:order-none shrink-0"
    >
      {open && (
        <div
          className="absolute bottom-full mb-2.5 left-1/2 -translate-x-1/2 w-[272px] sm:w-[296px] bg-[#020512]/95 border border-white/15 backdrop-blur-xl rounded-sm p-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.85)] z-40"
          role="dialog"
          aria-label="Observatory sky date selector"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2.5">
            <div>
              <p className="font-mono text-[10px] tracking-widest uppercase text-sky-200">
                APSIT Observatory
              </p>
              <p className="font-mono text-[9px] text-neutral-400 tracking-wider">
                19.27°N 72.97°E · 21:00 IST
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="cursor-target text-neutral-400 hover:text-white font-mono text-xs px-1.5 py-0.5 border border-white/10 rounded-sm"
              aria-label="Close sky selector"
            >
              ×
            </button>
          </div>

          <label className="block font-mono text-[10px] text-neutral-400 uppercase tracking-wider mb-1">
            Target Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) setCustomDate(e.target.value);
            }}
            style={{ colorScheme: "dark" }}
            className="w-full bg-white/[0.04] border border-white/15 focus:border-sky-300/60 focus:outline-none rounded-sm px-2.5 py-1.5 font-mono text-xs text-white mb-2.5"
          />

          <div className="flex flex-wrap gap-1.5 mb-2.5">
            <button
              type="button"
              onClick={useTodayDate}
              className={`cursor-target px-2 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors ${
                source === "today"
                  ? "border-sky-300/60 bg-sky-400/15 text-sky-200"
                  : "border-white/12 bg-white/[0.03] text-neutral-300 hover:border-white/30"
              }`}
            >
              Tonight
            </button>
            {eventDate && (
              <button
                type="button"
                onClick={useEventDate}
                title={eventTitle || "Upcoming MASC Event"}
                className={`cursor-target px-2 py-1 text-[10px] font-mono uppercase tracking-wider rounded-sm border transition-colors ${
                  source === "event"
                    ? "border-[var(--accent-hover)]/70 bg-red-500/15 text-red-200"
                    : "border-white/12 bg-white/[0.03] text-neutral-300 hover:border-white/30"
                }`}
              >
                Next Event
              </button>
            )}
          </div>

          <div className="mb-2.5">
            <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-wider mb-1">
              Seasonal Sky Presets
            </p>
            <div className="grid grid-cols-4 gap-1">
              {SEASON_PRESETS.map((preset) => {
                const active = selectedDate === preset.date;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setCustomDate(preset.date)}
                    className={`cursor-target py-1 text-[9.5px] font-mono rounded-sm border transition-colors ${
                      active
                        ? "border-sky-300/60 bg-sky-400/15 text-sky-200"
                        : "border-white/10 bg-white/[0.02] text-neutral-400 hover:text-white hover:border-white/25"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/10 pt-2 space-y-1.5">
            <div>
              <p className="font-mono text-[9px] text-neutral-500 uppercase tracking-wider mb-0.5">
                Featured Constellations ({visibleList.length})
              </p>
              <p className="font-mono text-[10px] text-sky-200/90 leading-relaxed">
                {visibleList.length > 0
                  ? visibleList.map((c) => `${c.name} (${c.avgAltDeg}°)`).join(" · ")
                  : "Low horizon cloudband"}
              </p>
            </div>
            <p className="font-mono text-[9px] text-neutral-400 tracking-wider">
              Eyepiece −142°: <span className="text-sky-200">{messierTarget.code} · {messierTarget.name}</span> ({messierTarget.distanceLabel})
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="cursor-target group flex items-center gap-2 px-3 py-1.5 rounded-sm bg-[#020512]/80 border border-white/15 hover:border-sky-300/45 backdrop-blur-md transition-colors duration-200"
        title="Inspect night sky constellations for a specific date or next event"
      >
        <span
          className={`size-1.5 rounded-full ${
            source === "event" ? "bg-[var(--accent-hover)] animate-pulse" : "bg-sky-300"
          }`}
        />
        <span className="font-mono text-[10px] tracking-wider uppercase text-neutral-300 group-hover:text-white">
          SKY · {formatShortDate(selectedDate)}
        </span>
        <span
          className={`font-mono text-[9px] px-1.5 py-0.5 rounded-sm uppercase tracking-wider ${
            source === "event"
              ? "bg-red-500/15 text-red-200 border border-red-400/30"
              : "bg-sky-400/10 text-sky-200/90 border border-sky-300/20"
          }`}
        >
          {badgeText}
        </span>
      </button>
    </div>
  );
};
