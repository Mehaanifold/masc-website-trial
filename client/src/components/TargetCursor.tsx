// @ts-nocheck
"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useThemeStore } from "@/store/theme";

const checkIsDarkBackground = (el: Element | null): boolean => {
  if (!el || typeof window === "undefined") return false;

  // 1. Fast check: explicitly marked dark container, modal, footer, or dark background classes
  const darkContainer = el.closest(
    '[data-cursor-white], [data-dark-bg], [data-theme="dark"], .dark, [data-dark="true"], footer, dialog, [role="dialog"], [class*="bg-black"], [class*="bg-neutral-950"], [class*="bg-neutral-900"], [class*="bg-slate-950"], [class*="bg-slate-900"], [class*="bg-zinc-950"], [class*="bg-zinc-900"], [class*="bg-[#080d1a]"], [class*="bg-[#050811]"]'
  );
  if (darkContainer) {
    // Check if there is an explicit light override inside the dark container
    const lightOverride = el.closest(
      '[data-cursor-dark], [data-light-bg], [data-theme="light"], .light, [class*="bg-white"]'
    );
    if (lightOverride && darkContainer.contains(lightOverride)) {
      return false;
    }
    return true;
  }

  // 2. Computed background color inspection
  let curr: Element | null = el;
  let depth = 0;
  while (curr && curr !== document.body && curr !== document.documentElement && depth < 5) {
    depth++;
    const style = window.getComputedStyle(curr);
    const bg = style.backgroundColor;
    if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
      const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (match) {
        const r = parseInt(match[1], 10);
        const g = parseInt(match[2], 10);
        const b = parseInt(match[3], 10);
        const a = match[4] !== undefined ? parseFloat(match[4]) : 1;
        if (a >= 0.35) {
          const brightness = (r * 299 + g * 587 + b * 114) / 1000;
          return brightness < 130;
        }
      }
    }
    curr = curr.parentElement;
  }

  return false;
};

const TargetCursor = ({
  targetSelector = "a, button, .cursor-target, .team-card, .site-btn, input, select, textarea, [role=\"button\"], [data-cursor-target]",
}: {
  targetSelector?: string;
}) => {
  const dotRef = useRef<HTMLDivElement>(null);
  const cornersRef = useRef<(HTMLDivElement | null)[]>([]);

  const { theme } = useThemeStore();
  const [isTouch, setIsTouch] = useState(true);

  useEffect(() => {
    const checkTouch = () => {
      const hasTouch =
        window.matchMedia("(pointer: coarse)").matches ||
        "ontouchstart" in window ||
        navigator.maxTouchPoints > 0;
      setIsTouch(hasTouch);
    };

    checkTouch();
  }, []);

  const isLight = theme === "light";
  const primaryColor = isLight ? "#0f172a" : "#ffffff";

  useEffect(() => {
    if (isTouch) {
      document.documentElement.classList.remove("custom-cursor-active");
      return;
    }

    // Hide native cursor completely and unconditionally on desktop
    document.documentElement.classList.add("custom-cursor-active");

    const dot = dotRef.current;
    const corners = cornersRef.current.filter(Boolean) as HTMLDivElement[];
    if (!dot || corners.length < 4) return;

    // Quick setters for 60fps GPU-accelerated coordinate updates
    const setTL_X = gsap.quickSetter(corners[0], "x", "px");
    const setTL_Y = gsap.quickSetter(corners[0], "y", "px");
    const setTR_X = gsap.quickSetter(corners[1], "x", "px");
    const setTR_Y = gsap.quickSetter(corners[1], "y", "px");
    const setBR_X = gsap.quickSetter(corners[2], "x", "px");
    const setBR_Y = gsap.quickSetter(corners[2], "y", "px");
    const setBL_X = gsap.quickSetter(corners[3], "x", "px");
    const setBL_Y = gsap.quickSetter(corners[3], "y", "px");
    const setDotX = gsap.quickSetter(dot, "x", "px");
    const setDotY = gsap.quickSetter(dot, "y", "px");

    const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let hasMoved = false;

    const half = 14; // resting box half-size (28x28px resting square)
    const padding = 5; // padding when framing a target

    // Corner positions
    const cPos = [
      { x: mouse.x - half, y: mouse.y - half },
      { x: mouse.x + half, y: mouse.y - half },
      { x: mouse.x + half, y: mouse.y + half },
      { x: mouse.x - half, y: mouse.y + half },
    ];

    let activeTarget: HTMLElement | null = null;
    let isHovering = false;
    let isOverDark = false;
    let lastEvaluatedTarget: Element | null = null;

    const getNormalColor = () => (isOverDark || !isLight ? "#ffffff" : primaryColor);

    const updateColorState = (force = false) => {
      if (isHovering) return;
      const targetColor = getNormalColor();
      gsap.to(corners, {
        borderColor: targetColor,
        duration: force ? 0 : 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(dot, {
        backgroundColor: targetColor,
        duration: force ? 0 : 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const evaluateTargetDarkness = (target: Element | null) => {
      if (!isLight) return; // In dark mode, cursor is always white
      if (target === lastEvaluatedTarget) return;
      lastEvaluatedTarget = target;

      const dark = checkIsDarkBackground(target);
      if (dark !== isOverDark) {
        isOverDark = dark;
        updateColorState();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      // Keep the center dot locked 1:1 to the pointer with zero lag
      setDotX(mouse.x);
      setDotY(mouse.y);

      if (!hasMoved) {
        hasMoved = true;
        cPos[0] = { x: mouse.x - half, y: mouse.y - half };
        cPos[1] = { x: mouse.x + half, y: mouse.y - half };
        cPos[2] = { x: mouse.x + half, y: mouse.y + half };
        cPos[3] = { x: mouse.x - half, y: mouse.y + half };
      }

      evaluateTargetDarkness(e.target as Element | null);
    };

    const handleMouseOver = (e: MouseEvent) => {
      evaluateTargetDarkness(e.target as Element | null);
      const target = (e.target as HTMLElement | null)?.closest(targetSelector) as HTMLElement | null;
      if (target) {
        const rect = target.getBoundingClientRect();
        // Ignore overly huge elements (e.g. body or screen-wide containers)
        if (rect.width > 0 && rect.height > 0 && rect.width < window.innerWidth * 0.95 && rect.height < window.innerHeight * 0.95) {
          activeTarget = target;
          if (!isHovering) {
            isHovering = true;
            gsap.to(corners, {
              borderColor: "var(--accent, #E5383B)",
              duration: 0.22,
              ease: "power2.out",
              overwrite: "auto",
            });
            gsap.to(dot, {
              backgroundColor: "var(--accent, #E5383B)",
              scale: 0.75,
              duration: 0.22,
              ease: "power2.out",
              overwrite: "auto",
            });
          }
        }
      }
    };

    const handleMouseOut = (e: MouseEvent) => {
      const related = (e.relatedTarget as HTMLElement | null)?.closest(targetSelector) as HTMLElement | null;
      if (!related) {
        activeTarget = null;
        if (isHovering) {
          isHovering = false;
          const normalColor = getNormalColor();
          gsap.to(corners, {
            borderColor: normalColor,
            duration: 0.25,
            ease: "power2.out",
            overwrite: "auto",
          });
          gsap.to(dot, {
            backgroundColor: normalColor,
            scale: 1,
            duration: 0.25,
            ease: "power2.out",
            overwrite: "auto",
          });
        }
      } else {
        const rect = related.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.width < window.innerWidth * 0.95 && rect.height < window.innerHeight * 0.95) {
          activeTarget = related;
        } else {
          activeTarget = null;
        }
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("mouseover", handleMouseOver, { passive: true });
    window.addEventListener("mouseout", handleMouseOut, { passive: true });

    let rafId: number;
    const ticker = () => {
      setDotX(mouse.x);
      setDotY(mouse.y);

      // Calculate target destinations for each corner
      const dest: { x: number; y: number }[] = [];

      if (activeTarget && activeTarget.isConnected) {
        const rect = activeTarget.getBoundingClientRect();
        dest[0] = { x: rect.left - padding, y: rect.top - padding };
        dest[1] = { x: rect.right + padding, y: rect.top - padding };
        dest[2] = { x: rect.right + padding, y: rect.bottom + padding };
        dest[3] = { x: rect.left - padding, y: rect.bottom + padding };
      } else {
        if (activeTarget && !activeTarget.isConnected) {
          activeTarget = null;
          isHovering = false;
          const normalColor = getNormalColor();
          gsap.to(corners, { borderColor: normalColor, duration: 0.25 });
          gsap.to(dot, { backgroundColor: normalColor, scale: 1, duration: 0.25 });
        }
        dest[0] = { x: mouse.x - half, y: mouse.y - half };
        dest[1] = { x: mouse.x + half, y: mouse.y - half };
        dest[2] = { x: mouse.x + half, y: mouse.y + half };
        dest[3] = { x: mouse.x - half, y: mouse.y + half };
      }

      // Single-stage snappy corner lerp (no double-lerp lag)
      const speed = activeTarget ? 0.42 : 0.72;
      for (let i = 0; i < 4; i++) {
        cPos[i].x += (dest[i].x - cPos[i].x) * speed;
        cPos[i].y += (dest[i].y - cPos[i].y) * speed;
      }

      setTL_X(cPos[0].x);
      setTL_Y(cPos[0].y);
      setTR_X(cPos[1].x);
      setTR_Y(cPos[1].y);
      setBR_X(cPos[2].x);
      setBR_Y(cPos[2].y);
      setBL_X(cPos[3].x);
      setBL_Y(cPos[3].y);

      rafId = requestAnimationFrame(ticker);
    };

    rafId = requestAnimationFrame(ticker);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mouseout", handleMouseOut);
      cancelAnimationFrame(rafId);
    };
  }, [isTouch, primaryColor, targetSelector]);

  if (isTouch) {
    return null;
  }

  return (
    <div
      className="fixed top-0 left-0 w-0 h-0 pointer-events-none z-[999999]"
      aria-hidden="true"
    >
      {/* Center Precision Dot */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full pointer-events-none will-change-transform transition-colors duration-200 -translate-x-1/2 -translate-y-1/2"
        style={{
          backgroundColor: primaryColor,
        }}
      />

      {/* Top-Left Corner Bracket */}
      <div
        ref={(el) => { cornersRef.current[0] = el; }}
        className="fixed top-0 left-0 w-3 h-3 border-t-2 border-l-2 pointer-events-none will-change-transform transition-colors duration-200"
        style={{
          borderColor: primaryColor,
        }}
      />

      {/* Top-Right Corner Bracket */}
      <div
        ref={(el) => { cornersRef.current[1] = el; }}
        className="fixed top-0 left-0 w-3 h-3 border-t-2 border-r-2 pointer-events-none will-change-transform transition-colors duration-200 -translate-x-full"
        style={{
          borderColor: primaryColor,
        }}
      />

      {/* Bottom-Right Corner Bracket */}
      <div
        ref={(el) => { cornersRef.current[2] = el; }}
        className="fixed top-0 left-0 w-3 h-3 border-b-2 border-r-2 pointer-events-none will-change-transform transition-colors duration-200 -translate-x-full -translate-y-full"
        style={{
          borderColor: primaryColor,
        }}
      />

      {/* Bottom-Left Corner Bracket */}
      <div
        ref={(el) => { cornersRef.current[3] = el; }}
        className="fixed top-0 left-0 w-3 h-3 border-b-2 border-l-2 pointer-events-none will-change-transform transition-colors duration-200 -translate-y-full"
        style={{
          borderColor: primaryColor,
        }}
      />
    </div>
  );
};

export default TargetCursor;
