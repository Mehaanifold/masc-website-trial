"use client";

import { useEffect, useRef } from "react";
import { getTelescopeAngleRad, getTelescopeGlintProgress } from "@/store/telescope";

export function TelescopeBeam() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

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
      dpr = window.devicePixelRatio || 1;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(canvas);

    window.addEventListener("resize", handleResize);

    const render = () => {
      ctx.save();
      ctx.scale(dpr, dpr);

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
      const beamSpread = 0.24; // focused cone
      const beamRange = Math.min(width, height) * 0.95;

      const beamTipX = apertureX + Math.cos(currentBeamAngle) * beamRange;
      const beamTipY = apertureY + Math.sin(currentBeamAngle) * beamRange;

      const leftAngle = currentBeamAngle - beamSpread;
      const rightAngle = currentBeamAngle + beamSpread;
      const coneLeftX = apertureX + Math.cos(leftAngle) * beamRange;
      const coneLeftY = apertureY + Math.sin(leftAngle) * beamRange;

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

      const glint = getTelescopeGlintProgress();
      if (glint > 0) {
        const ease = 1 - Math.pow(1 - glint, 3);
        const fadeOut = 1 - glint;
        ctx.beginPath();
        ctx.arc(apertureX, apertureY, 4 + ease * 18, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.85 * fadeOut})`;
        ctx.lineWidth = 1.6 * fadeOut + 0.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(apertureX, apertureY, 5 * fadeOut + 2, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.65 * fadeOut})`;
        ctx.fill();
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
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 block h-full w-full"
    />
  );
}
