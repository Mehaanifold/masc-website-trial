// @ts-nocheck
"use client";

import React, { useEffect, useRef } from "react";
import { useThemeStore } from "@/store/theme";
import { getTelescopeAngleRad } from "@/store/telescope";

interface Star {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  glowFactor: number;
}

interface HorizontalBeam {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  thickness: number;
}

export const CosmicStarfield: React.FC<{
  className?: string;
}> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useThemeStore();
  const isLight = theme === "light";

  const constellationFadeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let dpr = 1;
    let width = 0;
    let height = 0;

    const handleResize = () => {
      if (!canvas) return;
      dpr = window.devicePixelRatio || 1;
      
      const w = window.innerWidth;
      const h = window.innerHeight;
      width = w;
      height = h;

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);

      initStars();
      initLightBeams();
    };

    // Minimal, natural star collection - evenly distributed across the entire cosmos
    const stars: Star[] = [];

    const initStars = () => {
      stars.length = 0;
      const isMobile = width < 640;
      // Lighter density and smaller, softer stars on mobile so text and constellation stay uncluttered
      const count = isMobile
        ? Math.min(Math.max(Math.floor((width * height) / 9000), 28), 55)
        : Math.min(Math.max(Math.floor((width * height) / 5500), 100), 220);

      for (let i = 0; i < count; i++) {
        const radius = isMobile
          ? Math.random() * 0.85 + 0.65
          : Math.random() * 1.2 + 0.9;
        const baseAlpha = isMobile
          ? Math.random() * 0.35 + 0.25
          : Math.random() * 0.45 + 0.35;

        stars.push({
          x: Math.random() * width,
          y: Math.random() * (height * 0.85),
          radius,
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: Math.random() * 0.025 + 0.01,
          twinkleOffset: Math.random() * Math.PI * 2,
          glowFactor: 0,
        });
      }
    };

    // Horizontal speed lines for Light Mode
    const hBeams: HorizontalBeam[] = [];
    const initLightBeams = () => {
      hBeams.length = 0;
      const count = Math.floor(height / 45);
      for (let i = 0; i < count; i++) {
        hBeams.push({
          x: Math.random() * width * 1.5 - width * 0.5,
          y: (i + 1) * (height / (count + 1)),
          length: Math.random() * 180 + 80,
          speed: Math.random() * 3.5 + 2.5,
          alpha: Math.random() * 0.18 + 0.08,
          thickness: Math.random() * 1.2 + 0.6,
        });
      }
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(canvas);

    window.addEventListener("resize", handleResize);

    let time = 0;

    const render = () => {
      time += 0.016;

      ctx.save();
      ctx.scale(dpr, dpr);

      // LIGHT MODE
      if (isLight) {
        ctx.clearRect(0, 0, width, height);

        for (const b of hBeams) {
          b.x += b.speed;
          if (b.x > width + b.length) {
            b.x = -b.length - Math.random() * 100;
            b.speed = Math.random() * 4 + 2.5;
          }

          const grad = ctx.createLinearGradient(b.x - b.length, b.y, b.x, b.y);
          grad.addColorStop(0, "transparent");
          grad.addColorStop(0.8, "rgba(15, 23, 42, 0.08)");
          grad.addColorStop(1, "rgba(15, 23, 42, 0.18)");

          ctx.beginPath();
          ctx.moveTo(b.x - b.length, b.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = grad;
          ctx.lineWidth = b.thickness;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(b.x, b.y, b.thickness, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(15, 23, 42, 0.22)";
          ctx.fill();
        }

        ctx.restore();
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // DARK MODE: Clean transparent canvas over the ambient midnight grid
      ctx.clearRect(0, 0, width, height);

      // Telescope mount pivot location & objective aperture - dynamically calibrated to SVG hardware
      let pivotX = width * 0.5;
      let pivotY = height * 0.44;
      let apertureX = pivotX;
      let apertureY = pivotY;
      let currentBeamAngle = getTelescopeAngleRad();

      const pivotMarker = document.getElementById("masc-telescope-pivot");
      const apertureMarker = document.getElementById("masc-telescope-aperture");
      const cRect = canvas.getBoundingClientRect();

      if (pivotMarker && apertureMarker) {
        const pRect = pivotMarker.getBoundingClientRect();
        const aRect = apertureMarker.getBoundingClientRect();
        pivotX = pRect.left + pRect.width * 0.5 - cRect.left;
        pivotY = pRect.top + pRect.height * 0.5 - cRect.top;
        apertureX = aRect.left + aRect.width * 0.5 - cRect.left;
        apertureY = aRect.top + aRect.height * 0.5 - cRect.top;
        // Invariant dynamic angle derived directly from physical rotated DOM node
        currentBeamAngle = Math.atan2(apertureY - pivotY, apertureX - pivotX);
      } else {
        const opticEl = document.getElementById("masc-telescope-optic");
        if (opticEl) {
          const oRect = opticEl.getBoundingClientRect();
          pivotX = oRect.left + oRect.width * 0.5 - cRect.left;
          pivotY = oRect.top + oRect.height * 0.475 - cRect.top;
        }
        const tubeLength = (53.5 / 160) * 100;
        apertureX = pivotX + Math.cos(currentBeamAngle) * tubeLength;
        apertureY = pivotY + Math.sin(currentBeamAngle) * tubeLength;
      }

      const tubeLength = Math.hypot(apertureX - pivotX, apertureY - pivotY);
      const restingAngle = (-142 * Math.PI) / 180; // resting angle ~ -142 deg
      const beamSpread = 0.24; // focused cone
      const beamRange = Math.min(width, height) * 0.95;

      const beamTipX = apertureX + Math.cos(currentBeamAngle) * beamRange;
      const beamTipY = apertureY + Math.sin(currentBeamAngle) * beamRange;

      const leftAngle = currentBeamAngle - beamSpread;
      const rightAngle = currentBeamAngle + beamSpread;
      const coneLeftX = apertureX + Math.cos(leftAngle) * beamRange;
      const coneLeftY = apertureY + Math.sin(leftAngle) * beamRange;

      // Soft volumetric starlight cone emerging from telescope objective
      const beamGradient = ctx.createRadialGradient(
        apertureX,
        apertureY,
        Math.max(4, tubeLength * 0.2),
        apertureX,
        apertureY,
        beamRange
      );
      beamGradient.addColorStop(0, "rgba(255, 255, 255, 0.3)");
      beamGradient.addColorStop(0.22, "rgba(224, 242, 254, 0.13)");
      beamGradient.addColorStop(0.65, "rgba(186, 230, 253, 0.035)");
      beamGradient.addColorStop(1, "transparent");

      ctx.beginPath();
      ctx.moveTo(apertureX, apertureY);
      ctx.lineTo(coneLeftX, coneLeftY);
      ctx.arc(apertureX, apertureY, beamRange, leftAngle, rightAngle);
      ctx.closePath();
      ctx.fillStyle = beamGradient;
      ctx.fill();

      // Atmospheric center guide ray
      const beamCenterLine = ctx.createLinearGradient(apertureX, apertureY, beamTipX, beamTipY);
      beamCenterLine.addColorStop(0, "rgba(255, 255, 255, 0.65)");
      beamCenterLine.addColorStop(0.35, "rgba(186, 230, 253, 0.25)");
      beamCenterLine.addColorStop(1, "transparent");

      ctx.beginPath();
      ctx.moveTo(apertureX, apertureY);
      ctx.lineTo(beamTipX, beamTipY);
      ctx.strokeStyle = beamCenterLine;
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Lens flare highlight at telescope aperture
      ctx.beginPath();
      ctx.arc(apertureX, apertureY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
      ctx.fill();

      // Minimal Constellation Easter Egg:
      // Fixed in the night sky in the upper-left quadrant (~ -142°).
      // Only illuminates when the telescope aims toward this region of the cosmos.
      let angleDist = Math.abs(currentBeamAngle - restingAngle);
      while (angleDist > Math.PI) angleDist = Math.PI * 2 - angleDist;

      const isAligned = angleDist < 0.22;
      const targetFade = isAligned ? 0.75 : 0;
      constellationFadeRef.current += (targetFade - constellationFadeRef.current) * 0.06;
      const cFade = constellationFadeRef.current;

      // Celestial position fixed in the cosmos (relative to telescope mount, not moving with the tube)
      // Clamped along the -142° ray so the "M" constellation stays clear of the fixed Navbar and viewport edges
      const cScale = width < 640 ? 0.75 : 1;
      const minTopClearance = 96;
      const minCenterY = minTopClearance + 20 * cScale;
      const minLeftMargin = 48 * cScale + 16;
      const maxDistY = (pivotY - minCenterY) / Math.abs(Math.sin(restingAngle));
      const maxDistX = (pivotX - minLeftMargin) / Math.abs(Math.cos(restingAngle));
      const restingDist = Math.max(
        75,
        Math.min(Math.min(width, height) * 0.34, maxDistY, maxDistX),
      );
      const cx = pivotX + Math.cos(restingAngle) * restingDist;
      const cy = pivotY + Math.sin(restingAngle) * restingDist;

      const cPts = [
        { x: cx - 48 * cScale, y: cy + 24 * cScale },
        { x: cx - 24 * cScale, y: cy - 20 * cScale },
        { x: cx, y: cy + 6 * cScale },
        { x: cx + 24 * cScale, y: cy - 20 * cScale },
        { x: cx + 48 * cScale, y: cy + 24 * cScale },
      ];

      // Draw constellation lines and stars ONLY when illuminated by the telescope beam
      if (cFade > 0.02) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cPts[0].x, cPts[0].y);
        for (let j = 1; j < cPts.length; j++) {
          ctx.lineTo(cPts[j].x, cPts[j].y);
        }
        ctx.strokeStyle = `rgba(186, 230, 253, ${cFade * 0.65})`;
        ctx.lineWidth = 1.0;
        ctx.setLineDash([4, 6]);
        ctx.stroke();
        ctx.restore();

        // Render the 5 constellation stars
        for (const cp of cPts) {
          const starTwinkle = Math.sin(time * 3 + cp.x) * 0.15;
          const starAlpha = Math.min(1.0, (0.4 + starTwinkle) * cFade);

          if (cFade > 0.05) {
            ctx.beginPath();
            ctx.arc(cp.x, cp.y, 7 * cFade, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(186, 230, 253, ${cFade * 0.3})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(cp.x, cp.y, 2.0, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.globalAlpha = starAlpha;
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // Render Background Stars with subtle illumination when under beam
      const isMobileView = width < 640;
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];

        // Soft, peaceful twinkle (quieter resting opacity on mobile)
        const twinkle = Math.sin(time * 2.5 + s.twinkleOffset) * 0.18;
        let starAlpha = isMobileView
          ? Math.min(Math.max(s.baseAlpha + twinkle * 0.75, 0.2), 0.65)
          : Math.min(Math.max(s.baseAlpha + twinkle, 0.3), 0.95);

        // Dim stars slightly behind center hero text band on mobile for readability
        if (
          isMobileView &&
          s.x > width * 0.12 &&
          s.x < width * 0.88 &&
          s.y > height * 0.26 &&
          s.y < height * 0.56
        ) {
          starAlpha *= 0.45;
        }

        // Distance & angle to telescope aperture
        const dx = s.x - apertureX;
        const dy = s.y - apertureY;
        const starDist = Math.hypot(dx, dy);
        const starAngle = Math.atan2(dy, dx);

        let diff = starAngle - currentBeamAngle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        const absDiff = Math.abs(diff);

        // Gentle glow when illuminated by telescope beam
        let targetGlow = 0;
        if (absDiff < beamSpread && starDist < beamRange && starDist > 30) {
          const angularFactor = Math.cos((absDiff / beamSpread) * (Math.PI / 2));
          const distFactor = Math.max(0, 1 - (starDist / beamRange) * 0.6);
          targetGlow = Math.max(0, angularFactor * distFactor);
        }

        // Keep background stars quieter inside the "M" constellation zone so the M stands out cleanly
        const nearConstellation =
          cFade > 0.05 &&
          Math.abs(s.x - cx) < 62 * cScale &&
          Math.abs(s.y - cy) < 38 * cScale;
        if (nearConstellation) {
          targetGlow *= 0.25;
          starAlpha *= 0.5;
        }

        s.glowFactor += (targetGlow - s.glowFactor) * 0.14;

        // When hit by light beam: gentle brighten + subtle soft halo (softer on mobile)
        if (s.glowFactor > 0.05) {
          const glow = s.glowFactor * (isMobileView ? 0.65 : 1);
          starAlpha = Math.min(1.0, starAlpha + glow * 0.5);

          // Soft minimal halo
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius * 2.6, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${glow * 0.35})`;
          ctx.fill();

          // Delicate cross flare (skip inside constellation zone or dim on mobile)
          if (!nearConstellation) {
            ctx.beginPath();
            const flare = s.radius * (isMobileView ? 2.4 : 3.2);
            ctx.moveTo(s.x - flare, s.y);
            ctx.lineTo(s.x + flare, s.y);
            ctx.moveTo(s.x, s.y - flare);
            ctx.lineTo(s.x, s.y + flare);
            ctx.strokeStyle = `rgba(255, 255, 255, ${glow * 0.55})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }

        // Star Core
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius + s.glowFactor * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = starAlpha;
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [isLight]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none z-0 block ${className}`}
      style={{ width: "100%", height: "100%" }}
    />
  );
};
