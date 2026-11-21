"use client";

import React, { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, type MotionValue } from "motion/react";
import { useThemeStore } from "@/store/theme";

// Celebration active date range: 1st anniversary window
export const BIRTHDAY_WINDOW = {
  start: "2026-11-01T00:00:00Z",
  end: "2026-12-01T23:59:59Z",
};

interface MascBirthdayEasterEggProps {
  isLight: boolean;
  angleMotion?: MotionValue<number>;
  telescopeContainerRef?: React.RefObject<HTMLDivElement | null>;
}

interface BurstParticle {
  id: number;
  char: string;
  isRed: boolean;
  left: number;
  top: number;
  driftX: number;
  driftY: number;
  delay: number;
  size: string;
  opacity: number;
}

// Check if current wall clock time is within the birthday window
const isWithinBirthdayWindow = (): boolean => {
  try {
    const now = Date.now();
    const start = new Date(BIRTHDAY_WINDOW.start).getTime();
    const end = new Date(BIRTHDAY_WINDOW.end).getTime();
    return now >= start && now <= end;
  } catch {
    return false;
  }
};

// Error boundary to guarantee the hero never crashes even if easter egg fails
export class BirthdayEasterEggErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Fail silently to preserve hero layout
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const MascBirthdayEasterEggInner: React.FC<MascBirthdayEasterEggProps> = ({
  isLight,
  angleMotion,
  telescopeContainerRef,
}) => {
  const [active, setActive] = useState(false);
  const [telescopeEl, setTelescopeEl] = useState<HTMLElement | null>(null);
  const isAnimatingRef = useRef(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Theme store state for item 4 (dark mode toggle trigger)
  const { theme } = useThemeStore();
  const prevThemeRef = useRef<string | null>(null);
  const [burstParticles, setBurstParticles] = useState<BurstParticle[]>([]);
  const burstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 1. Log ASCII message to console once only on page load
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ((window as any).__MASC_EASTER_EGG_LOGGED__) return;
    (window as any).__MASC_EASTER_EGG_LOGGED__ = true;

    try {
      console.log(
        `%c      .   *   .\n         /\n    ====[====>\n       /|\\\n      / | \\\n\n MASC turns 1 · First orbit complete.`,
        "font-family: monospace; font-size: 11px; color: #94a3b8; font-weight: bold;"
      );
    } catch {
      // Ignore if console logging is restricted
    }
  }, []);

  // 2. Click / Tap trigger on the telescope
  const handleTrigger = () => {
    // Ignore rapid repeat clicks while animating
    if (isAnimatingRef.current) return;
    isAnimatingRef.current = true;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Rotate upward slightly (~14 degrees up from resting -142 to -156) with slow ease
    if (angleMotion && !prefersReducedMotion) {
      angleMotion.set(-156);
    }

    setActive(true);

    // Also trigger symbol burst on telescope click (forced so user sees it right away)
    triggerSymbolBurst(true);

    // After 4 seconds, ease back to normal and fade out
    if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    resetTimerRef.current = setTimeout(() => {
      if (angleMotion && !prefersReducedMotion) {
        angleMotion.set(-142);
      }
      setActive(false);

      // Unlock clicks after fade-out transition completes (~500ms)
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = setTimeout(() => {
        isAnimatingRef.current = false;
      }, 500);
    }, 4000);
  };

  // Find and bind to telescope element
  useEffect(() => {
    const target =
      telescopeContainerRef?.current ||
      document.getElementById("masc-telescope-clickable") ||
      document.getElementById("masc-telescope-optic");

    if (target) {
      setTelescopeEl(target);
      target.addEventListener("click", handleTrigger);
    }

    return () => {
      if (target) {
        target.removeEventListener("click", handleTrigger);
      }
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
    };
  }, [telescopeContainerRef, angleMotion]);

  // 4. Birthday Math Symbol Burst when switching to Dark Mode
  const triggerSymbolBurst = (force = false) => {
    try {
      // Date window check
      if (!isWithinBirthdayWindow()) return;

      // Session storage check (play at most once per session unless forced)
      if (typeof window === "undefined") return;
      if (!force && window.sessionStorage?.getItem("masc_birthday_burst_played") === "true") return;

      // prefers-reduced-motion check
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      // Mark played in session storage
      try {
        window.sessionStorage?.setItem("masc_birthday_burst_played", "true");
      } catch {}

      // 25 small math symbols with red used sparingly (index 5 and 15)
      const symbols = [
        "π", "Σ", "∫", "√", "Δ", "1", "∞", "π", "∫", "Σ",
        "√", "∞", "Δ", "π", "Σ", "1", "∫", "√", "∞", "Δ",
        "π", "1", "Σ", "∫", "∞"
      ];

      const newParticles: BurstParticle[] = symbols.map((char, i) => {
        const isRed = i === 5 || i === 15;
        // Spread evenly across the screen width (8% to 92%)
        const left = Math.round(8 + (i * 3.4 + (Math.random() * 2 - 1)));
        // Spawn centered in view around the hero (35% to 65% from top)
        const top = Math.round(35 + Math.random() * 30);
        const driftX = Math.round((Math.random() - 0.5) * 80);
        const driftY = -Math.round(140 + Math.random() * 120);
        const delay = Math.round(Math.random() * 250);
        const size = char === "1" ? "text-base sm:text-lg" : "text-lg sm:text-2xl";
        const opacity = Math.round((0.85 + Math.random() * 0.15) * 100) / 100;

        return {
          id: Date.now() + i,
          char,
          isRed,
          left,
          top,
          driftX,
          driftY,
          delay,
          size,
          opacity,
        };
      });

      setBurstParticles(newParticles);
      console.log("🔭 [MASC] 1st Birthday symbol burst triggered!");

      // Remove particles from DOM when finished (~2.6s)
      if (burstTimerRef.current) clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => {
        setBurstParticles([]);
      }, 2800);
    } catch {
      // Silently catch so theme switch never fails
    }
  };

  // Watch for user toggling from light to dark
  useEffect(() => {
    // Skip on initial load
    if (prevThemeRef.current === null) {
      prevThemeRef.current = theme;
      return;
    }

    const wasLight = prevThemeRef.current === "light";
    const isNowDark = theme === "dark";
    prevThemeRef.current = theme;

    // Trigger ONLY on user action (switching to dark mode)
    if (wasLight && isNowDark) {
      triggerSymbolBurst();
    }
  }, [theme]);

  const textColorClass = isLight ? "text-neutral-500/60" : "text-neutral-400/30";
  const subtitleColorClass = isLight ? "text-neutral-600" : "text-neutral-400";

  return (
    <>
      {/* 1. Third faint floating formula: Δt = 1 yr
          On mobile (<640px): placed centered at -top-5 so it never collides horizontally with
          e^(iπ)+1=0 on the left and ΔG=ΔH-TΔS on the right.
          On desktop (>=640px): aligned in the watermark row. */}
      <div
        className={`absolute inset-x-0 -top-5 sm:-top-12 flex justify-center sm:justify-start sm:px-4 md:px-12 pointer-events-none select-none transition-colors duration-300 ${textColorClass}`}
        aria-hidden="true"
      >
        <span className="font-mono text-[10px] sm:text-xs tracking-widest sm:ml-[22%] md:ml-[24%]">
          Δt = 1 yr
        </span>
      </div>

      {/* 2a. Small faint celestial stars around telescope aperture pinned to the telescope box */}
      {telescopeEl &&
        createPortal(
          <div
            className={`absolute inset-0 pointer-events-none select-none transition-opacity duration-500 z-30 ${
              active ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden="true"
          >
            {/* Star 1 - Above-left of aperture */}
            <div className="absolute -top-3 left-[15%] w-[2px] h-[2px] rounded-full bg-white opacity-90 shadow-[0_0_2px_rgba(255,255,255,0.8)]" />
            {/* Star 2 - High above tube */}
            <div className="absolute -top-5 left-[35%] w-[2.5px] h-[2.5px] rounded-full bg-white shadow-[0_0_3px_rgba(255,255,255,0.9)]" />
            {/* Star 3 - Near aperture tip */}
            <div className="absolute -top-1 left-[50%] w-[1.5px] h-[1.5px] rounded-full bg-white opacity-80" />
            {/* Star 4 - Left of hood */}
            <div className="absolute top-4 -left-3 w-[2px] h-[2px] rounded-full bg-white opacity-85" />
          </div>,
          telescopeEl
        )}

      {/* 2b. One line of small text below the subtitle */}
      <div
        className={`w-full text-center transition-all duration-500 select-none overflow-hidden ${
          active
            ? "max-h-8 opacity-100 mt-2 sm:mt-2.5 translate-y-0"
            : "max-h-0 opacity-0 mt-0 -translate-y-1 pointer-events-none"
        }`}
        aria-live="polite"
      >
        <p className={`text-[10px] sm:text-xs font-mono tracking-widest uppercase ${subtitleColorClass}`}>
          First orbit complete · One year of curiosity.
        </p>
      </div>

      {/* 4. Birthday Symbol Burst (drifts upward and fades out on switch to dark mode / telescope click) */}
      {burstParticles.length > 0 &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 pointer-events-none z-[99999] overflow-hidden select-none"
            aria-hidden="true"
          >
            {burstParticles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ opacity: p.opacity, x: 0, y: 0 }}
                animate={{ opacity: 0, x: p.driftX, y: p.driftY }}
                transition={{
                  duration: 2.4,
                  delay: p.delay / 1000,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`fixed font-mono font-bold ${p.size} ${
                  p.isRed ? "text-[var(--accent,#E5383B)]" : "text-white"
                } drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]`}
                style={{
                  left: `${p.left}%`,
                  top: `${p.top}%`,
                  willChange: "transform, opacity",
                }}
              >
                {p.char}
              </motion.span>
            ))}
          </div>,
          document.body
        )}
    </>
  );
};

export const MascBirthdayEasterEgg: React.FC<MascBirthdayEasterEggProps> = (props) => {
  return (
    <BirthdayEasterEggErrorBoundary>
      <MascBirthdayEasterEggInner {...props} />
    </BirthdayEasterEggErrorBoundary>
  );
};

export default MascBirthdayEasterEgg;
