"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { useCoverStore } from "@/store/cover";
import { useThemeStore } from "@/store/theme";
import { setTelescopeAngleDeg, useTelescopeSpotlightStore } from "@/store/telescope";
import { MascBirthdayEasterEgg } from "./MascBirthdayEasterEgg";

const IDLE_SPOTLIGHT_DELAY_MS = 30000;
const SPOTLIGHT_COOLDOWN_MS = 30000;
const SPOTLIGHT_STEP_MS = 650;
const SPOTLIGHT_TARGETS = ["events", "blogs", "register", "menu"] as const;

interface EmissionLine {
  element: string;
  label: string;
  color: string;
  secondary: string;
}

const EMISSION_LINES: EmissionLine[] = [
  { element: "Li", label: "Li I · 670.8 nm", color: "#C62828", secondary: "#36566F" },
  { element: "Cu", label: "Cu I · 510.6 nm", color: "#0F766E", secondary: "#36566F" },
  { element: "Na", label: "Na D₂ · 589.0 nm", color: "#B45309", secondary: "#36566F" },
  { element: "K", label: "K I · 404.4 nm", color: "#6D28D9", secondary: "#36566F" },
];

interface ColorimetricPulse {
  id: number;
  x: number;
  y: number;
  line: EmissionLine;
}

export const MascTelescopeLogo = () => {
  const { setHovered } = useCoverStore();
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const telescopeBoxRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pulseIdRef = useRef(0);
  const emissionIdxRef = useRef(0);
  const pulseTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [pulses, setPulses] = useState<ColorimetricPulse[]>([]);

  useEffect(() => {
    const timers = pulseTimersRef.current;
    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, []);

  const triggerColorimetricPulse = () => {
    if (!isLight) return;

    const boxEl = telescopeBoxRef.current;
    const apertureEl = document.getElementById("masc-telescope-aperture");

    let originX = boxEl ? boxEl.clientWidth * 0.28 : 24;
    let originY = boxEl ? boxEl.clientHeight * 0.26 : 24;

    if (boxEl && apertureEl) {
      const boxRect = boxEl.getBoundingClientRect();
      const apRect = apertureEl.getBoundingClientRect();
      originX = apRect.left + apRect.width * 0.5 - boxRect.left;
      originY = apRect.top + apRect.height * 0.5 - boxRect.top;
    }

    const line = EMISSION_LINES[emissionIdxRef.current % EMISSION_LINES.length];
    emissionIdxRef.current += 1;

    const id = ++pulseIdRef.current;
    setPulses((prev) => [...prev.slice(-3), { id, x: originX, y: originY, line }]);

    const cleanupTimer = setTimeout(() => {
      setPulses((prev) => prev.filter((p) => p.id !== id));
    }, 1150);
    pulseTimersRef.current.push(cleanupTimer);
  };

  // Smooth mouse tilt tracking for the telescope optical tube
  // Resting angle is -142 deg (pointing up-left, classic MASC 'A' pose)
  const angleMotion = useMotionValue(-142);
  const springConfig = { damping: 24, stiffness: 100 };
  const smoothAngle = useSpring(angleMotion, springConfig);

  // Sync instantaneous spring angle directly with telescope store on every frame
  useEffect(() => {
    setTelescopeAngleDeg(smoothAngle.get());
    const unsubscribe = smoothAngle.on("change", (latestDeg) => {
      setTelescopeAngleDeg(latestDeg);
    });
    return () => {
      unsubscribe();
    };
  }, [smoothAngle]);

  useEffect(() => {
    let isInteracting = false;
    let isSpotlighting = false;
    let lastActivityAt = Date.now();
    let lastSpotlightAt = 0;
    const spotlightTimers: ReturnType<typeof setTimeout>[] = [];
    const { setSpotlightTarget } = useTelescopeSpotlightStore.getState();

    const getPivotCoords = () => {
      const opticEl = document.getElementById("masc-telescope-optic");
      if (opticEl) {
        const oRect = opticEl.getBoundingClientRect();
        return {
          pivotX: oRect.left + oRect.width * 0.5,
          pivotY: oRect.top + oRect.height * 0.475,
        };
      }
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        return {
          pivotX: rect.left + rect.width / 2,
          pivotY: rect.top + rect.height * 0.44,
        };
      }
      return null;
    };

    const getAngleToCoords = (clientX: number, clientY: number) => {
      const pivot = getPivotCoords();
      if (!pivot) return null;
      const dx = clientX - pivot.pivotX;
      const dy = clientY - pivot.pivotY;
      let targetDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Map atan2 smoothly onto the continuous upper/horizon arc [-198°, +18°]
      // keeping the bottom tripod-leg zone [+18°..+162°] blocked with zero wrap-around spin
      if (targetDeg > 90) {
        targetDeg -= 360;
      }
      if (targetDeg < -198) {
        targetDeg = -198;
      } else if (targetDeg > 18) {
        targetDeg = 18;
      }
      return targetDeg;
    };

    const cancelSpotlight = () => {
      while (spotlightTimers.length) {
        const timer = spotlightTimers.pop();
        if (timer) clearTimeout(timer);
      }
      if (isSpotlighting) {
        isSpotlighting = false;
        setSpotlightTarget(null);
      }
    };

    const registerActivity = () => {
      lastActivityAt = Date.now();
      cancelSpotlight();
    };

    const setTargetFromCoords = (clientX: number, clientY: number) => {
      const targetDeg = getAngleToCoords(clientX, clientY);
      if (targetDeg === null) return;

      registerActivity();
      isInteracting = true;
      angleMotion.set(targetDeg);

      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        isInteracting = false;
      }, 3500);
    };

    const startNavbarSpotlight = () => {
      if (isSpotlighting || isInteracting) return;
      if (window.scrollY > 180) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const visibleTargets = SPOTLIGHT_TARGETS.map((name) => {
        const el = document.querySelector<HTMLElement>(`[data-nav-spotlight="${name}"]`);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return null;
        return {
          name,
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      }).filter((item): item is { name: (typeof SPOTLIGHT_TARGETS)[number]; x: number; y: number } => Boolean(item));

      if (visibleTargets.length === 0) return;

      isSpotlighting = true;
      lastSpotlightAt = Date.now();

      visibleTargets.forEach((target, index) => {
        const timer = setTimeout(() => {
          const deg = getAngleToCoords(target.x, target.y);
          if (deg !== null) {
            angleMotion.set(deg);
          }
          setSpotlightTarget(target.name);
        }, index * SPOTLIGHT_STEP_MS);
        spotlightTimers.push(timer);
      });

      // Return to classic -142° constellation pointing after showing navbar options
      const returnTimer = setTimeout(() => {
        setSpotlightTarget(null);
        angleMotion.set(-142);
      }, visibleTargets.length * SPOTLIGHT_STEP_MS + 180);
      spotlightTimers.push(returnTimer);

      const resumeAmbientTimer = setTimeout(() => {
        t = 0;
        isSpotlighting = false;
      }, visibleTargets.length * SPOTLIGHT_STEP_MS + 700);
      spotlightTimers.push(resumeAmbientTimer);
    };

    const handleMouseMove = (e: MouseEvent) => {
      setTargetFromCoords(e.clientX, e.clientY);
    };

    const handleTouch = (e: TouchEvent) => {
      if (e.touches && e.touches[0]) {
        setTargetFromCoords(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("touchmove", handleTouch, { passive: true });
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("scroll", registerActivity, { passive: true });
    window.addEventListener("keydown", registerActivity, { passive: true });
    window.addEventListener("pointerdown", registerActivity, { passive: true });

    // Smooth autonomous celestial sweep when idle + periodic navbar spotlight tour
    let animId: number;
    let t = 0;
    const scanLoop = () => {
      t += 0.012;
      const now = Date.now();

      if (
        !isInteracting &&
        !isSpotlighting &&
        now - lastActivityAt >= IDLE_SPOTLIGHT_DELAY_MS &&
        now - lastSpotlightAt >= SPOTLIGHT_COOLDOWN_MS
      ) {
        startNavbarSpotlight();
      }

      if (!isInteracting && !isSpotlighting) {
        // Serene, gentle breathing scan across the night sky (~ -154° to -130°)
        const ambientAngle = -142 + Math.sin(t * 0.7) * 12;
        angleMotion.set(ambientAngle);
      }
      animId = requestAnimationFrame(scanLoop);
    };
    animId = requestAnimationFrame(scanLoop);

    return () => {
      cancelAnimationFrame(animId);
      cancelSpotlight();
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouch);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("scroll", registerActivity);
      window.removeEventListener("keydown", registerActivity);
      window.removeEventListener("pointerdown", registerActivity);
    };
  }, [angleMotion]);

  const handleScrollTo = (id: string) => {
    if (typeof window === "undefined") return;
    const el = document.getElementById(id);
    if (!el) return;

    const isTouch =
      window.matchMedia("(pointer: coarse)").matches ||
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0;

    if (!isTouch && (window as any).lenis && typeof (window as any).lenis.scrollTo === "function") {
      try {
        (window as any).lenis.scrollTo(el, { offset: -70 });
        return;
      } catch (err) {
        // Fall back to native
      }
    }

    el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const telescopeColor = isLight ? "#0f172a" : "white";

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative z-20 flex flex-col items-center justify-center select-none px-4 max-w-4xl mx-auto w-full"
    >
      {/* Mathematical, Physical & Chemical Constants subtle watermark */}
      <div
        className={`absolute -top-12 inset-x-0 flex justify-between items-center px-4 md:px-12 pointer-events-none text-[11px] sm:text-xs font-mono tracking-widest select-none transition-colors duration-300 ${isLight ? "text-[#36566F]/75" : "text-neutral-400/30"
          }`}
      >
        <span>{isLight ? "A = εbc" : "e^(iπ) + 1 = 0"}</span>
        <span className="hidden sm:inline">
          {isLight ? "Ĥψ = Eψ" : "∇ × E = -∂B/∂t"}
        </span>
        <span>{isLight ? "S = k_B ln Ω" : "ΔG = ΔH - TΔS"}</span>
      </div>

      {/* Main M A S C Layout */}
      <div className="relative flex items-center justify-center gap-2 sm:gap-5 md:gap-8 lg:gap-12 w-full mt-4">
        {/* Letter M */}
        <motion.span
          whileHover={{ y: -3 }}
          className={`cursor-target font-serif text-[clamp(4.25rem,18vw,5.5rem)] md:text-[clamp(3.6rem,11vw,7.8rem)] font-bold tracking-tight leading-none transition-colors duration-200 ${isLight
            ? "text-neutral-900 drop-shadow-[0_2px_10px_rgba(0,0,0,0.12)] hover:text-[var(--accent)]"
            : "text-white drop-shadow-[0_4px_20px_rgba(255,255,255,0.25)] hover:text-[var(--accent-hover)]"
            }`}
          style={{ fontFamily: "'TimesNR', serif" }}
        >
          M
        </motion.span>

        {/* Letter A: Astronomical Telescope with firmly grounded tripod & smoothly pivoting optical tube */}
        <div
          id="masc-telescope-clickable"
          ref={telescopeBoxRef}
          onClick={triggerColorimetricPulse}
          className="cursor-target relative flex items-center justify-center h-[clamp(4.8rem,14vw,9.5rem)] w-[clamp(4.2rem,12vw,8.5rem)] -translate-y-2 sm:-translate-y-3 md:-translate-y-4 cursor-pointer group shrink-0"
        >
          {/* Light Mode atomic emission spectrum pulse emitted from telescope aperture */}
          {isLight &&
            pulses.map((pulse) => (
              <React.Fragment key={pulse.id}>
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-20 rounded-full"
                  style={{
                    left: pulse.x,
                    top: pulse.y,
                    width: 34,
                    height: 34,
                    marginLeft: -17,
                    marginTop: -17,
                    border: `1.5px solid ${pulse.line.color}`,
                    boxShadow: `0 0 0 1px ${pulse.line.secondary}44, inset 0 0 10px ${pulse.line.color}26`,
                  }}
                  initial={
                    prefersReducedMotion
                      ? { scale: 1, opacity: 0.6 }
                      : { scale: 0.35, opacity: 0.85, borderColor: pulse.line.color }
                  }
                  animate={
                    prefersReducedMotion
                      ? { scale: 1, opacity: 0 }
                      : { scale: 2.6, opacity: 0, borderColor: pulse.line.secondary }
                  }
                  transition={{ duration: prefersReducedMotion ? 0.4 : 0.85, ease: "easeOut" }}
                />
                <motion.span
                  aria-hidden="true"
                  className="pointer-events-none absolute z-30 whitespace-nowrap font-mono text-[9px] sm:text-[10px] font-semibold tracking-wider px-1.5 py-0.5 rounded-sm bg-[#f6f4ed]/90 border"
                  style={{
                    left: pulse.x,
                    top: pulse.y - 24,
                    color: pulse.line.color,
                    borderColor: `${pulse.line.color}40`,
                    transform: "translateX(-50%)",
                  }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0.9, y: 0 }
                      : { opacity: 0, y: 4 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 0, y: 0 }
                      : { opacity: [0, 1, 1, 0], y: -16 }
                  }
                  transition={{ duration: 1.1, ease: "easeOut", times: [0, 0.15, 0.72, 1] }}
                >
                  {pulse.line.label}
                </motion.span>
              </React.Fragment>
            ))}
          <div
            className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-300 ${isLight
              ? "drop-shadow-[0_2px_8px_rgba(0,0,0,0.2)]"
              : "drop-shadow-[0_0_12px_rgba(255,255,255,0.35)]"
              }`}
          >
            <svg
              id="masc-telescope-optic"
              className="w-full h-full object-contain overflow-visible"
              viewBox="0 0 160 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Tripod Legs & Mount Stand - Firmly Grounded forming the letter 'A' */}
              {/* Tripod Mount / Head */}
              <circle cx="80" cy="95" r="7.5" fill={telescopeColor} />
              <rect x="76" y="92" width="8" height="12" rx="2" fill={telescopeColor} />
              {/* Invisible hardware calibration marker for canvas beam alignment */}
              <circle id="masc-telescope-pivot" cx="80" cy="95" r="0.1" opacity="0" pointerEvents="none" />

              {/* Tripod Legs matching reference image */}
              {/* Center leg */}
              <polygon points="78,100 82,100 83,184 77,184" fill={telescopeColor} />
              {/* Left leg */}
              <polygon points="76,98 79,102 46,186 42,184" fill={telescopeColor} />
              {/* Right leg */}
              <polygon points="84,98 81,102 118,186 122,184" fill={telescopeColor} />

              {/* Tripod spreader bars */}
              <line
                x1="58"
                y1="146"
                x2="106"
                y2="146"
                stroke={telescopeColor}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <circle cx="80" cy="146" r="3" fill={telescopeColor} />

              {/* Telescope Optical Tube - Refractor pivots smoothly to track the night sky */}
              <motion.g
                style={{
                  rotate: smoothAngle,
                  transformBox: "view-box",
                  transformOrigin: "80px 95px",
                }}
              >
                {/* Main Optical Tube (along +X axis at 0 deg) */}
                <rect x="52" y="89" width="56" height="12" rx="1.5" fill={telescopeColor} />

                {/* Mounting Rings */}
                <rect x="76" y="87" width="8" height="16" rx="2" fill={telescopeColor} />

                {/* Objective Lens / Dew Shield (Front Hood pointing forward) */}
                <rect x="108" y="87" width="22" height="16" rx="2" fill={telescopeColor} />
                <rect x="130" y="86" width="3.5" height="18" rx="1" fill={telescopeColor} />
                {/* Instantaneous aperture calibration tip */}
                <circle id="masc-telescope-aperture" cx="133.5" cy="95" r="0.1" opacity="0" pointerEvents="none" />

                {/* Eyepiece / Focuser assembly (Back end) */}
                <rect x="40" y="91" width="12" height="8" rx="1" fill={telescopeColor} />
                <rect x="32" y="89" width="8" height="12" rx="1.5" fill={telescopeColor} />
                <rect x="27" y="90" width="5" height="10" rx="1" fill={telescopeColor} />

                {/* Finder Scope */}
                <rect x="72" y="81" width="24" height="4.5" rx="1" fill={telescopeColor} />
                <line x1="77" y1="85" x2="77" y2="89" stroke={telescopeColor} strokeWidth="2" />
                <line x1="91" y1="85" x2="91" y2="89" stroke={telescopeColor} strokeWidth="2" />
              </motion.g>
            </svg>
          </div>
        </div>

        {/* Letter S */}
        <motion.span
          whileHover={{ y: -3 }}
          className={`cursor-target font-serif text-[clamp(4.25rem,18vw,5.5rem)] md:text-[clamp(3.6rem,11vw,7.8rem)] font-bold tracking-tight leading-none transition-colors duration-200 ${isLight
            ? "text-neutral-900 drop-shadow-[0_2px_10px_rgba(0,0,0,0.12)] hover:text-[var(--accent)]"
            : "text-white drop-shadow-[0_4px_20px_rgba(255,255,255,0.25)] hover:text-[var(--accent-hover)]"
            }`}
          style={{ fontFamily: "'TimesNR', serif" }}
        >
          S
        </motion.span>

        {/* Letter C */}
        <motion.span
          whileHover={{ y: -3 }}
          className={`cursor-target font-serif text-[clamp(4.25rem,18vw,5.5rem)] md:text-[clamp(3.6rem,11vw,7.8rem)] font-bold tracking-tight leading-none transition-colors duration-200 ${isLight
            ? "text-neutral-900 drop-shadow-[0_2px_10px_rgba(0,0,0,0.12)] hover:text-[var(--accent)]"
            : "text-white drop-shadow-[0_4px_20px_rgba(255,255,255,0.25)] hover:text-[var(--accent-hover)]"
            }`}
          style={{ fontFamily: "'TimesNR', serif" }}
        >
          C
        </motion.span>
      </div>

      {/* Subtitle: MATHS AND APPLIED SCIENCES CLUB */}
      <div className="mt-2.5 sm:mt-4 text-center w-full">
        <h2
          className={`cursor-target font-display text-xs sm:text-sm md:text-base lg:text-lg font-medium tracking-[0.2em] sm:tracking-[0.25em] md:tracking-[0.3em] uppercase transition-colors duration-200 ${isLight
            ? "text-neutral-900 hover:text-[var(--accent)]"
            : "text-white drop-shadow-[0_2px_10px_rgba(255,255,255,0.25)] hover:text-[var(--accent-hover)]"
            }`}
        >
          Maths and Applied Sciences Club
        </h2>
        <p
          className={`mt-1 sm:mt-1.5 text-[10px] sm:text-xs font-mono tracking-widest uppercase transition-colors duration-300 ${isLight ? "text-neutral-600" : "text-neutral-400"
            }`}
        >
          Department of Humanities & Applied Sciences · APSIT
        </p>
      </div>

      {/* 1st Birthday Easter Egg */}
      <MascBirthdayEasterEgg isLight={isLight} angleMotion={angleMotion} />

      {/* Clean, Directional Action Buttons with Hover Red Glow in Dark Mode / Flat Red in Light Mode */}
      <div className="mt-4 sm:mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 w-full">
        <button
          type="button"
          onClick={() => handleScrollTo("about")}
          onTouchEnd={(e) => {
            e.preventDefault();
            handleScrollTo("about");
          }}
          className={`cursor-target group flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-display uppercase tracking-widest transition-all duration-200 rounded-sm touch-manipulation ${isLight
            ? "border border-black/20 bg-white text-neutral-900 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-neutral-50"
            : "border border-white/20 bg-black/50 text-white hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
            }`}
        >
          <span>Explore</span>
          <span className="text-[10px] opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-transform duration-200">
            ↓
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleScrollTo("team")}
          onTouchEnd={(e) => {
            e.preventDefault();
            handleScrollTo("team");
          }}
          className={`cursor-target group flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-display uppercase tracking-widest transition-all duration-200 rounded-sm touch-manipulation ${isLight
            ? "border border-black/20 bg-white text-neutral-900 hover:border-[var(--accent)] hover:text-[var(--accent)] hover:bg-neutral-50"
            : "border border-white/20 bg-black/50 text-white hover:border-[var(--accent-hover)] hover:text-white hover:shadow-[var(--btn-glow)]"
            }`}
        >
          <span>Our Team</span>
          {/* Downward arrow since team section is below on the page */}
          <span className="text-[10px] opacity-70 group-hover:opacity-100 group-hover:translate-y-0.5 transition-transform duration-200">
            ↓
          </span>
        </button>
      </div>
    </div>
  );
};
