"use client";

import { fetchHeroNotificationItem, HeroNotificationItem } from "@/lib/heroNotification";
import { useSkyStore } from "@/store/sky";
import { useTelescopeSpotlightStore } from "@/store/telescope";
import { useThemeStore } from "@/store/theme";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const HeroNotification = () => {
  const [item, setItem] = useState<HeroNotificationItem | null>(null);
  const router = useRouter();
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const isSpotlighted = useTelescopeSpotlightStore((state) => state.spotlightTarget === "notification");

  useEffect(() => {
    let active = true;
    const loadNotification = async () => {
      const nextItem = await fetchHeroNotificationItem();
      if (active) {
        setItem(nextItem);
        if (nextItem?.kind === "event") {
          useSkyStore.getState().setUpcomingEvent(nextItem.subtitle, nextItem.title);
        } else {
          useSkyStore.getState().setUpcomingEvent(null, null);
        }
      }
    };

    loadNotification();
    return () => {
      active = false;
    };
  }, []);

  if (!item) return null;

  const isGold = item.kind === "blogOfMonth";

  const containerClasses = isGold
    ? isLight
      ? "bg-[#F8F1DF]/95 border border-[var(--feature-line)] hover:border-[var(--feature)] shadow-sm text-neutral-900"
      : "bg-[#020512]/90 border border-[var(--feature-line)] hover:border-[var(--feature)] shadow-[0_4px_20px_rgba(0,0,0,0.5),var(--feature-glow)] text-white"
    : isLight
    ? "bg-white/90 border border-black/15 hover:border-black/30 shadow-sm text-neutral-900"
    : "bg-[#020512]/85 border border-white/12 hover:border-white/30 shadow-[0_4px_20px_rgba(0,0,0,0.5)] text-white";

  const thumbClasses = isGold
    ? isLight
      ? "bg-[#efe5c9] border border-[var(--feature-line)]"
      : "bg-neutral-900 border border-[var(--feature-line)]"
    : isLight
    ? "bg-neutral-200 border border-black/10"
    : "bg-neutral-900 border border-white/10";

  return (
    <div
      data-nav-spotlight="notification"
      onClick={() => router.push(item.href)}
      style={
        isGold && !isLight
          ? {
              backgroundImage: "linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(2, 5, 18, 0.9))",
            }
          : undefined
      }
      className={`cursor-target group flex flex-row justify-start items-center backdrop-blur-md w-full sm:w-auto md:w-[320px] lg:w-[350px] h-[92px] gap-x-3.5 p-2.5 rounded-sm transition-all duration-200 ${containerClasses} ${
        isSpotlighted
          ? isGold
            ? "border-[var(--feature)] ring-1 ring-[var(--feature)]/45"
            : "border-[var(--accent)] ring-1 ring-[var(--accent)]/45"
          : ""
      }`}
    >
      {/* 9:16 Vertical Flyer / Poster Thumbnail */}
      <div className={`h-full aspect-[9/16] shrink-0 overflow-hidden rounded-sm ${thumbClasses}`}>
        <img
          src={item.banner || "/hero-cosmos.jpeg"}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "/hero-cosmos.jpeg";
          }}
          width={180}
          height={320}
          fetchPriority="high"
          decoding="async"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          alt={item.title}
        />
      </div>

      <div className="flex flex-col justify-between items-start overflow-hidden w-full h-full py-0.5 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="size-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: isGold ? "var(--feature)" : "var(--accent, #E5383B)" }}
          />
          <span
            className={`text-[10px] uppercase font-display font-medium tracking-wider ${
              isGold ? "" : isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
            style={isGold ? { color: "var(--feature-text)" } : undefined}
          >
            {isGold ? "★ Blog Of The Month" : "Latest Event"}
          </span>
        </div>

        <h2
          className={`cursor-target text-xs font-display font-medium uppercase truncate w-full transition-colors ${
            isGold
              ? isLight
                ? "text-neutral-900 group-hover:text-[var(--feature-text)]"
                : "text-white group-hover:text-[var(--feature-text)]"
              : isLight
              ? "text-neutral-900 group-hover:text-[var(--accent-hover)]"
              : "text-white group-hover:text-[var(--accent-hover)]"
          }`}
        >
          {item.title}
        </h2>

        <span
          className={`text-[10px] font-mono truncate w-full ${
            isGold
              ? isLight
                ? "text-[#6b4f12]"
                : "text-neutral-300"
              : isLight
              ? "text-neutral-600"
              : "text-neutral-400"
          }`}
        >
          {item.subtitle}
        </span>
      </div>
    </div>
  );
};

export default HeroNotification;
