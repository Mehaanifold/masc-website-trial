"use client";

import { useEffect, useRef } from "react";
import type Lenis from "@studio-freight/lenis";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useCoverStore } from "@/store/cover";
import { useThemeStore } from "@/store/theme";
import {
  getParticleClusterTarget,
  getSkyTourStops,
  setTelescopeAngleDeg,
  triggerTelescopeGlint,
  useTelescopeSpotlightStore,
} from "@/store/telescope";
import { MascBirthdayEasterEgg } from "./MascBirthdayEasterEgg";

const IDLE_SPOTLIGHT_DELAY_MS = 30000;
const SPOTLIGHT_COOLDOWN_MS = 30000;
const SPOTLIGHT_STEP_MS = 1050;
const SKY_TOUR_STEP_MS = 2800;
const SKY_TARGET_DWELL_MS = 8500;
const SKY_TARGET_POLL_MS = 350;
const SPOTLIGHT_TARGETS = ["notification", "menu"] as const;
const KIND_PRIORITY: Record<string, number> = { solar: 3, deep: 2, star: 1 };

export const MascTelescopeLogo = () => {
  const { setHovered } = useCoverStore();
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const isLightRef = useRef(isLight);
  const containerRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Smooth mouse tilt tracking for the telescope optical tube
  const angleMotion = useMotionValue(-115);
  const springConfig = { damping: 24, stiffness: 100 };
  const smoothAngle = useSpring(angleMotion, springConfig);

  useEffect(() => {
    isLightRef.current = isLight;
  }, [isLight]);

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
      if (Math.hypot(dx, dy) < 4) return null;
      let targetDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
      // Map atan2 smoothly onto the continuous arc [-220°, +40°], keeping the tripod-leg
      // zone [+40°..+140°] blocked with zero wrap-around spin
      if (targetDeg > 90) {
        targetDeg -= 360;
      }
      if (targetDeg < -220) {
        targetDeg = -220;
      } else if (targetDeg > 40) {
        targetDeg = 40;
      }
      return targetDeg;
    };

    let activeSkyTargetId: string | null = null;
    let skyTargetStep = 0;
    let lastSkySwitchAt = 0;
    let lastSkyPollAt = 0;
    let cachedSkyAngle: number | null = null;
    let lastClusterDeg: number | null = null;

    const pickValidStopAngle = (clientX: number, clientY: number, pivot: { pivotX: number; pivotY: number }) => {
      if (clientY >= pivot.pivotY - 20) return null;
      const dx = clientX - pivot.pivotX;
      const dy = clientY - pivot.pivotY;
      if (Math.hypot(dx, dy) < 60) return null;
      let deg = (Math.atan2(dy, dx) * 180) / Math.PI;
      if (deg > 90) deg -= 360;
      if (deg < -195 || deg > 15) return null;
      return deg;
    };

    const findVisibleSkyTarget = (now: number): number | null => {
      if (isLightRef.current) return null;
      const pivot = getPivotCoords();
      if (!pivot) return null;

      // Prefer tracing visible constellation chains and solar/deep-sky stops in order
      const tourStops = getSkyTourStops()
        .map((stop) => {
          const deg = pickValidStopAngle(stop.clientX, stop.clientY, pivot);
          return deg === null ? null : { id: stop.id, deg };
        })
        .filter((item): item is { id: string; deg: number } => Boolean(item));

      if (tourStops.length > 0) {
        if (now - lastSkySwitchAt >= SKY_TOUR_STEP_MS) {
          skyTargetStep += 1;
          lastSkySwitchAt = now;
        }
        const tracked = activeSkyTargetId && now - lastSkySwitchAt < SKY_TOUR_STEP_MS
          ? tourStops.find((stop) => stop.id === activeSkyTargetId)
          : null;
        if (tracked) return tracked.deg;

        const picked = tourStops[skyTargetStep % tourStops.length];
        if (activeSkyTargetId !== picked.id) {
          activeSkyTargetId = picked.id;
          lastSkySwitchAt = now;
          triggerTelescopeGlint();
        }
        return picked.deg;
      }

      const chart = document.querySelector<HTMLElement>('[data-sky-chart="hero"]');
      if (!chart) return null;
      const chartRect = chart.getBoundingClientRect();
      if (chartRect.width <= 1 || chartRect.height <= 1) return null;

      const candidates: Array<{ id: string; deg: number; score: number }> = [];
      for (const marker of chart.querySelectorAll<SVGElement>("[data-target-id]")) {
        const id = marker.dataset.targetId;
        if (!id) continue;
        const clientX = chartRect.left + Number(marker.dataset.targetX);
        const clientY = chartRect.top + Number(marker.dataset.targetY);
        if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) continue;

        const deg = pickValidStopAngle(clientX, clientY, pivot);
        if (deg === null) continue;

        const kindWeight = KIND_PRIORITY[marker.dataset.targetKind ?? "star"] ?? 1;
        const radius = Number(marker.dataset.targetRadius) || 1;
        candidates.push({ id, deg, score: kindWeight * 10 + radius });
      }

      if (candidates.length === 0) {
        activeSkyTargetId = null;
        return null;
      }

      candidates.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
      const pool = candidates.slice(0, 6);

      if (now - lastSkySwitchAt >= SKY_TARGET_DWELL_MS) {
        skyTargetStep += 1;
        lastSkySwitchAt = now;
        const picked = pool[skyTargetStep % pool.length];
        if (activeSkyTargetId !== picked.id) {
          activeSkyTargetId = picked.id;
          triggerTelescopeGlint();
        }
        return picked.deg;
      }

      const tracked = activeSkyTargetId ? candidates.find((c) => c.id === activeSkyTargetId) : null;
      if (tracked) return tracked.deg;

      lastSkySwitchAt = now;
      const picked = pool[skyTargetStep % pool.length];
      if (activeSkyTargetId !== picked.id) {
        activeSkyTargetId = picked.id;
        triggerTelescopeGlint();
      }
      return picked.deg;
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
            triggerTelescopeGlint();
          }
          setSpotlightTarget(target.name);
        }, index * SPOTLIGHT_STEP_MS);
        spotlightTimers.push(timer);
      });

      // Return to a real visible sky target (Dark Mode) or neutral upward arc (Light Mode)
      const returnTimer = setTimeout(() => {
        setSpotlightTarget(null);
        const skyAngle = findVisibleSkyTarget(Date.now());
        if (skyAngle !== null) {
          cachedSkyAngle = skyAngle;
          angleMotion.set(skyAngle);
        } else {
          angleMotion.set(-115);
        }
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

    // Smooth autonomous celestial lock/sweep when idle + periodic navbar spotlight tour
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
        if (!isLightRef.current) {
          if (now - lastSkyPollAt >= SKY_TARGET_POLL_MS) {
            lastSkyPollAt = now;
            cachedSkyAngle = findVisibleSkyTarget(now);
          }
          if (cachedSkyAngle !== null) {
            angleMotion.set(cachedSkyAngle);
          } else {
            angleMotion.set(-115 + Math.sin(t * 0.55) * 22);
          }
        } else {
          // Track densest particle cluster in Light Mode, with gentle drift fallback
          const cluster = getParticleClusterTarget();
          const clusterDeg = cluster && now - cluster.updatedAt < 2500
            ? getAngleToCoords(cluster.clientX, cluster.clientY)
            : null;
          if (clusterDeg !== null) {
            if (lastClusterDeg === null || Math.abs(clusterDeg - lastClusterDeg) > 16) {
              triggerTelescopeGlint();
            }
            lastClusterDeg = clusterDeg;
            angleMotion.set(clusterDeg);
          } else {
            lastClusterDeg = null;
            angleMotion.set(-110 + Math.sin(t * 0.45) * 38);
          }
        }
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

    const { lenis } = window as Window & { lenis?: Lenis };
    if (!isTouch && typeof lenis?.scrollTo === "function") {
      try {
        lenis.scrollTo(el, { offset: -70 });
        return;
      } catch {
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
          className="cursor-target relative flex items-center justify-center h-[clamp(4.8rem,14vw,9.5rem)] w-[clamp(4.2rem,12vw,8.5rem)] -translate-y-2 sm:-translate-y-3 md:-translate-y-4 cursor-pointer group shrink-0"
        >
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
