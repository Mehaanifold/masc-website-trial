// @ts-nocheck
"use client";

import React, { useEffect, useRef } from "react";
import { useThemeStore } from "@/store/theme";
import { getTelescopeAngleRad } from "@/store/telescope";
import { useSkyStore } from "@/store/sky";
import {
  getLocalSiderealDegForDate,
  getSeasonalMessierForLst,
  projectConstellationsForLst,
} from "@/lib/skyCatalog";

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

type MoleculeKind = "benzene" | "caffeine" | "aspirin" | "methane" | "water" | "co2" | "orbital2p";

interface Molecule {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  scale: number;
  kind: MoleculeKind;
  glowFactor: number;
}

export const CosmicStarfield: React.FC<{
  className?: string;
}> = ({ className = "" }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useThemeStore();
  const isLight = theme === "light";
  const selectedDate = useSkyStore((state) => state.selectedDate);

  const constellationFadeRef = useRef<number>(0);
  const targetLstRef = useRef<number>(getLocalSiderealDegForDate(selectedDate));
  const currentLstRef = useRef<number>(targetLstRef.current);

  useEffect(() => {
    targetLstRef.current = getLocalSiderealDegForDate(selectedDate);
  }, [selectedDate]);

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
      initMolecules();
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

    // Floating blueprint molecules & quantum orbitals for Light Mode Optical Spectrometer
    const molecules: Molecule[] = [];
    const moleculeKinds: MoleculeKind[] = [
      "caffeine",
      "methane",
      "aspirin",
      "orbital2p",
      "water",
      "co2",
      "benzene",
    ];

    const initMolecules = () => {
      molecules.length = 0;
      const isMobile = width < 640;
      const count = isMobile ? 7 : 14;

      for (let i = 0; i < count; i++) {
        // Spread around perimeter and mid-sky while keeping bottom horizon bar unobstructed
        const edgeBand = i % 3;
        let x = Math.random() * width;
        let y = 76 + Math.random() * Math.max(120, height * 0.74 - 76);

        if (!isMobile && edgeBand === 0) {
          x = Math.random() * (width * 0.28);
        } else if (!isMobile && edgeBand === 1) {
          x = width * 0.72 + Math.random() * (width * 0.28);
        }

        molecules.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 0.14,
          vy: (Math.random() - 0.5) * 0.12,
          angle: Math.random() * Math.PI * 2,
          vAngle: (Math.random() - 0.5) * 0.0022,
          scale: isMobile ? 0.72 + Math.random() * 0.18 : 0.88 + Math.random() * 0.24,
          kind: moleculeKinds[i % moleculeKinds.length],
          glowFactor: 0,
        });
      }
    };

    const drawAtomLabel = (
      label: string,
      lx: number,
      ly: number,
      alpha: number,
      accent = false,
      fontSize = 10
    ) => {
      if (alpha <= 0.03) return;
      ctx.save();
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = accent
        ? `rgba(198, 40, 40, ${alpha})`
        : `rgba(23, 37, 56, ${alpha})`;
      ctx.fillText(label, lx, ly);
      ctx.restore();
    };

    const drawSpectroTag = (text: string, worldX: number, worldY: number, alpha: number) => {
      if (alpha <= 0.12) return;
      ctx.save();
      ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
      const metrics = ctx.measureText(text);
      const padX = 5;
      const boxW = metrics.width + padX * 2;
      const boxH = 15;
      ctx.fillStyle = `rgba(246, 244, 237, ${alpha * 0.9})`;
      ctx.strokeStyle = `rgba(198, 40, 40, ${alpha * 0.45})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.roundRect(worldX - boxW / 2, worldY - boxH / 2, boxW, boxH, 2.5);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = `rgba(198, 40, 40, ${alpha * 0.95})`;
      ctx.fillText(text, worldX, worldY + 0.5);
      ctx.restore();
    };

    const drawMolecule = (m: Molecule, beamLit: number) => {
      const s = m.scale;
      const restAlpha = 0.14;
      const strokeAlpha = restAlpha + beamLit * 0.46;
      const labelAlpha = beamLit * 0.92;

      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);

      const bondStroke = beamLit > 0.25
        ? `rgba(23, 37, 56, ${strokeAlpha})`
        : `rgba(54, 86, 111, ${strokeAlpha})`;
      const highlightStroke = `rgba(198, 40, 40, ${0.12 + beamLit * 0.58})`;

      ctx.lineWidth = 1.15 + beamLit * 0.45;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      let tagText = "";
      let tagOffsetY = 28 * s;

      if (m.kind === "benzene") {
        const r = 17 * s;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.strokeStyle = bondStroke;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.strokeStyle = highlightStroke;
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (labelAlpha > 0.08) {
          ctx.rotate(-m.angle);
          drawAtomLabel("π", 0, 0, labelAlpha * 0.9, true);
        }
        tagText = "λmax 254 nm · π→π*";
        tagOffsetY = 27 * s;
      } else if (m.kind === "caffeine") {
        // Fused xanthine purine skeleton (6-ring pyrimidinedione + 5-ring imidazole)
        const r6 = 13 * s;
        const hexPts = [
          { x: -r6 * 1.4, y: -r6 * 0.5 },
          { x: -r6 * 0.55, y: -r6 },
          { x: r6 * 0.3, y: -r6 * 0.5 },
          { x: r6 * 0.3, y: r6 * 0.5 },
          { x: -r6 * 0.55, y: r6 },
          { x: -r6 * 1.4, y: r6 * 0.5 },
        ];
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        hexPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        ctx.stroke();

        // Fused 5-membered imidazole ring on right
        const imiTop = { x: r6 * 1.15, y: -r6 * 0.78 };
        const imiTip = { x: r6 * 1.68, y: 0 };
        const imiBot = { x: r6 * 1.15, y: r6 * 0.78 };
        ctx.beginPath();
        ctx.moveTo(hexPts[2].x, hexPts[2].y);
        ctx.lineTo(imiTop.x, imiTop.y);
        ctx.lineTo(imiTip.x, imiTip.y);
        ctx.lineTo(imiBot.x, imiBot.y);
        ctx.lineTo(hexPts[3].x, hexPts[3].y);
        ctx.stroke();

        // Methyl substituents & carbonyl double bonds (=O)
        ctx.beginPath();
        // N-methyls
        ctx.moveTo(hexPts[0].x, hexPts[0].y);
        ctx.lineTo(hexPts[0].x - 8 * s, hexPts[0].y - 5 * s);
        ctx.moveTo(hexPts[4].x, hexPts[4].y);
        ctx.lineTo(hexPts[4].x, hexPts[4].y + 9 * s);
        ctx.moveTo(imiTop.x, imiTop.y);
        ctx.lineTo(imiTop.x + 6 * s, imiTop.y - 7 * s);
        // Carbonyl =O at top-center & bottom-left
        ctx.moveTo(hexPts[1].x - 1.5 * s, hexPts[1].y);
        ctx.lineTo(hexPts[1].x - 1.5 * s, hexPts[1].y - 8 * s);
        ctx.moveTo(hexPts[1].x + 1.5 * s, hexPts[1].y);
        ctx.lineTo(hexPts[1].x + 1.5 * s, hexPts[1].y - 8 * s);
        ctx.moveTo(hexPts[5].x - 2 * s, hexPts[5].y + 1 * s);
        ctx.lineTo(hexPts[5].x - 9 * s, hexPts[5].y + 5 * s);
        ctx.moveTo(hexPts[5].x - 0.5 * s, hexPts[5].y + 3 * s);
        ctx.lineTo(hexPts[5].x - 7.5 * s, hexPts[5].y + 7 * s);
        ctx.stroke();

        if (labelAlpha > 0.08) {
          ctx.fillStyle = highlightStroke;
          for (const np of [hexPts[0], hexPts[4], imiTop, imiBot]) {
            ctx.beginPath();
            ctx.arc(np.x, np.y, 2 * s, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        tagText = "C₈H₁₀N₄O₂ · 273 nm";
        tagOffsetY = 26 * s;
      } else if (m.kind === "aspirin") {
        // Benzene core + carboxylic acid (-COOH) + acetyl ester (-OCOCH3)
        const r = 13 * s;
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k;
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, r * 0.54, 0, Math.PI * 2);
        ctx.strokeStyle = highlightStroke;
        ctx.setLineDash([2.5, 2.5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Ortho carboxylic acid + ester arms
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        ctx.moveTo(r, 0);
        ctx.lineTo(r + 10 * s, -4 * s);
        ctx.lineTo(r + 16 * s, 3 * s);
        ctx.moveTo(r + 9 * s, -4 * s);
        ctx.lineTo(r + 9 * s, -12 * s);
        ctx.moveTo(r + 11.5 * s, -4 * s);
        ctx.lineTo(r + 11.5 * s, -12 * s);

        const vx = Math.cos(Math.PI / 3) * r;
        const vy = Math.sin(Math.PI / 3) * r;
        ctx.moveTo(vx, vy);
        ctx.lineTo(vx + 7 * s, vy + 7 * s);
        ctx.lineTo(vx + 15 * s, vy + 4 * s);
        ctx.lineTo(vx + 20 * s, vy + 10 * s);
        ctx.stroke();

        tagText = "C₉H₈O₄ · 1750 cm⁻¹";
        tagOffsetY = 27 * s;
      } else if (m.kind === "methane") {
        // Cram tetrahedral stereochemistry: 2 planar bonds, 1 solid wedge, 1 hashed wedge
        const arm = 18 * s;
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -arm); // Axial H
        ctx.moveTo(0, 0);
        ctx.lineTo(arm * 0.94, arm * 0.34); // In-plane equatorial H
        ctx.stroke();

        // Solid wedged bond (coming toward viewer)
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-arm * 0.72, arm * 0.68);
        ctx.lineTo(-arm * 0.52, arm * 0.84);
        ctx.closePath();
        ctx.fillStyle = bondStroke;
        ctx.fill();

        // Hashed wedge bond (receding behind plane)
        const hx = -arm * 0.88;
        const hy = arm * 0.22;
        ctx.strokeStyle = highlightStroke;
        for (let step = 1; step <= 4; step++) {
          const frac = step / 4;
          const halfW = frac * 2.6 * s;
          const px = hx * frac;
          const py = hy * frac;
          ctx.beginPath();
          ctx.moveTo(px - halfW * 0.3, py - halfW);
          ctx.lineTo(px + halfW * 0.3, py + halfW);
          ctx.stroke();
        }

        if (labelAlpha > 0.08) {
          const invAngle = -m.angle;
          ctx.save();
          ctx.translate(0, -arm - 7 * s);
          ctx.rotate(invAngle);
          drawAtomLabel("H", 0, 0, labelAlpha);
          ctx.restore();
        }
        tagText = "CH₄ · 109.5° sp³";
        tagOffsetY = 26 * s;
      } else if (m.kind === "water") {
        // True 104.5° bent geometry + lone pair dots
        const arm = 18 * s;
        const halfAngle = (104.5 * Math.PI) / 360;
        const h1x = Math.cos(-halfAngle) * arm;
        const h1y = Math.sin(-halfAngle) * arm;
        const h2x = Math.cos(halfAngle) * arm;
        const h2y = Math.sin(halfAngle) * arm;

        ctx.beginPath();
        ctx.moveTo(h1x, h1y);
        ctx.lineTo(0, 0);
        ctx.lineTo(h2x, h2y);
        ctx.strokeStyle = bondStroke;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 3 * s, 0, Math.PI * 2);
        ctx.fillStyle = highlightStroke;
        ctx.fill();

        // Two non-bonding lone-pair dots behind O
        if (labelAlpha > 0.08) {
          ctx.fillStyle = `rgba(54, 86, 111, ${labelAlpha * 0.75})`;
          ctx.beginPath();
          ctx.arc(-6 * s, -2.5 * s, 1.3 * s, 0, Math.PI * 2);
          ctx.arc(-6 * s, 2.5 * s, 1.3 * s, 0, Math.PI * 2);
          ctx.fill();

          const invAngle = -m.angle;
          ctx.save();
          ctx.translate(h1x + 6 * s, h1y);
          ctx.rotate(invAngle);
          drawAtomLabel("H", 0, 0, labelAlpha);
          ctx.restore();
          ctx.save();
          ctx.translate(h2x + 6 * s, h2y);
          ctx.rotate(invAngle);
          drawAtomLabel("H", 0, 0, labelAlpha);
          ctx.restore();
        }
        tagText = "104.5° · 3400 cm⁻¹";
        tagOffsetY = 24 * s;
      } else if (m.kind === "co2") {
        const span = 21 * s;
        const d = 2.3 * s;
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        ctx.moveTo(-span, -d);
        ctx.lineTo(span, -d);
        ctx.moveTo(-span, d);
        ctx.lineTo(span, d);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, 2.8 * s, 0, Math.PI * 2);
        ctx.fillStyle = highlightStroke;
        ctx.fill();

        if (labelAlpha > 0.08) {
          const invAngle = -m.angle;
          ctx.save();
          ctx.translate(-span - 8 * s, 0);
          ctx.rotate(invAngle);
          drawAtomLabel("O", 0, 0, labelAlpha, true);
          ctx.restore();
          ctx.save();
          ctx.translate(span + 8 * s, 0);
          ctx.rotate(invAngle);
          drawAtomLabel("O", 0, 0, labelAlpha, true);
          ctx.restore();
        }
        tagText = "CO₂ · ν₃ 2349 cm⁻¹";
        tagOffsetY = 20 * s;
      } else {
        // Quantum 2p orbital nodal contour (+ and - phase lobes)
        const lobeR = 13 * s;
        ctx.strokeStyle = bondStroke;
        ctx.beginPath();
        ctx.ellipse(-lobeR * 0.72, 0, lobeR * 0.72, lobeR * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = highlightStroke;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.ellipse(lobeR * 0.72, 0, lobeR * 0.72, lobeR * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Nodal plane tick
        ctx.strokeStyle = `rgba(54, 86, 111, ${strokeAlpha * 0.65})`;
        ctx.beginPath();
        ctx.moveTo(0, -10 * s);
        ctx.lineTo(0, 10 * s);
        ctx.stroke();

        if (labelAlpha > 0.08) {
          const invAngle = -m.angle;
          ctx.save();
          ctx.translate(-lobeR * 0.72, 0);
          ctx.rotate(invAngle);
          drawAtomLabel("+", 0, 0, labelAlpha, false, 9);
          ctx.restore();
          ctx.save();
          ctx.translate(lobeR * 0.72, 0);
          ctx.rotate(invAngle);
          drawAtomLabel("−", 0, 0, labelAlpha, true, 9);
          ctx.restore();
        }
        tagText = "ψ₂p · l = 1";
        tagOffsetY = 22 * s;
      }

      ctx.restore();

      if (tagText && beamLit > 0.14) {
        drawSpectroTag(tagText, m.x, m.y + tagOffsetY, Math.min(1, beamLit * 1.15));
      }
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => {
      handleResize();
    });
    resizeObserver.observe(canvas);

    window.addEventListener("resize", handleResize);

    let time = 0;
    const skyConstellationGlow: Record<string, number> = {};

    const render = () => {
      time += 0.016;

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
      const restingAngle = (-142 * Math.PI) / 180; // resting angle ~ -142 deg
      const beamSpread = 0.24; // focused cone
      const beamRange = Math.min(width, height) * 0.95;

      const beamTipX = apertureX + Math.cos(currentBeamAngle) * beamRange;
      const beamTipY = apertureY + Math.sin(currentBeamAngle) * beamRange;

      const leftAngle = currentBeamAngle - beamSpread;
      const rightAngle = currentBeamAngle + beamSpread;
      const coneLeftX = apertureX + Math.cos(leftAngle) * beamRange;
      const coneLeftY = apertureY + Math.sin(leftAngle) * beamRange;

      // LIGHT MODE: Optical Spectrometer Probe + Skeletal Molecules + Aromatic Easter Egg
      if (isLight) {
        // Translucent steel-blue & crimson optical spectrometer beam emerging from aperture
        const specGrad = ctx.createRadialGradient(
          apertureX,
          apertureY,
          Math.max(4, tubeLength * 0.2),
          apertureX,
          apertureY,
          beamRange
        );
        specGrad.addColorStop(0, "rgba(198, 40, 40, 0.14)");
        specGrad.addColorStop(0.24, "rgba(54, 86, 111, 0.11)");
        specGrad.addColorStop(0.65, "rgba(88, 125, 151, 0.045)");
        specGrad.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.moveTo(apertureX, apertureY);
        ctx.lineTo(coneLeftX, coneLeftY);
        ctx.arc(apertureX, apertureY, beamRange, leftAngle, rightAngle);
        ctx.closePath();
        ctx.fillStyle = specGrad;
        ctx.fill();

        // Crisp spectrometer center optical ray
        const specCenterLine = ctx.createLinearGradient(
          apertureX,
          apertureY,
          beamTipX,
          beamTipY
        );
        specCenterLine.addColorStop(0, "rgba(198, 40, 40, 0.42)");
        specCenterLine.addColorStop(0.32, "rgba(54, 86, 111, 0.22)");
        specCenterLine.addColorStop(1, "transparent");

        ctx.beginPath();
        ctx.moveTo(apertureX, apertureY);
        ctx.lineTo(beamTipX, beamTipY);
        ctx.strokeStyle = specCenterLine;
        ctx.lineWidth = 1.05;
        ctx.setLineDash([6, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Aperture spectrometer lens ring
        ctx.beginPath();
        ctx.arc(apertureX, apertureY, 6, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(198, 40, 40, 0.38)";
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Hidden Aromatic Benzene Easter Egg at -142 deg (clamped safely below Navbar)
        let lightAngleDist = Math.abs(currentBeamAngle - restingAngle);
        while (lightAngleDist > Math.PI) lightAngleDist = Math.PI * 2 - lightAngleDist;

        const isChemAligned = lightAngleDist < 0.22;

        // Live optical wavelength telemetry along the beam ray (254 nm locks onto Benzene pi->pi*)
        let signedDeg = ((currentBeamAngle - restingAngle) * 180) / Math.PI;
        while (signedDeg > 180) signedDeg -= 360;
        while (signedDeg < -180) signedDeg += 360;
        const tunedNm = Math.abs(lightAngleDist) < 0.08
          ? 254
          : Math.round(Math.min(680, Math.max(205, 254 + signedDeg * 2.8)));

        const telemetryDist = Math.min(82, Math.max(54, beamRange * 0.16));
        const tx = apertureX + Math.cos(currentBeamAngle) * telemetryDist;
        const ty = apertureY + Math.sin(currentBeamAngle) * telemetryDist;
        const telemetryLabel = tunedNm === 254 ? "λ 254 nm · π→π*" : `λ ${tunedNm} nm`;

        ctx.save();
        ctx.font = "600 9.5px ui-monospace, SFMono-Regular, Menlo, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = tunedNm === 254 ? "rgba(198, 40, 40, 0.72)" : "rgba(54, 86, 111, 0.58)";
        ctx.fillText(telemetryLabel, tx, ty - 11);
        ctx.restore();
        const chemTargetFade = isChemAligned ? 0.92 : 0;
        constellationFadeRef.current += (chemTargetFade - constellationFadeRef.current) * 0.06;
        const chemFade = constellationFadeRef.current;

        const cScale = width < 640 ? 0.78 : 1;
        const minTopClearance = 96;
        const minCenterY = minTopClearance + 28 * cScale;
        const minLeftMargin = 54 * cScale + 18;
        const maxDistY = (pivotY - minCenterY) / Math.abs(Math.sin(restingAngle));
        const maxDistX = (pivotX - minLeftMargin) / Math.abs(Math.cos(restingAngle));
        const restingDist = Math.max(
          75,
          Math.min(Math.min(width, height) * 0.34, maxDistY, maxDistX)
        );
        const cx = pivotX + Math.cos(restingAngle) * restingDist;
        const cy = pivotY + Math.sin(restingAngle) * restingDist;

        // Faint resting blueprint + full crimson/slate illumination on -142 deg lock
        const ringAlpha = 0.07 + chemFade * 0.68;
        const ringRadius = 26 * cScale;
        ctx.save();
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k - Math.PI / 6;
          const vx = cx + Math.cos(a) * ringRadius;
          const vy = cy + Math.sin(a) * ringRadius;
          if (k === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
        ctx.strokeStyle =
          chemFade > 0.15
            ? `rgba(23, 37, 56, ${ringAlpha})`
            : `rgba(54, 86, 111, ${ringAlpha})`;
        ctx.lineWidth = chemFade > 0.15 ? 1.45 : 1.0;
        ctx.setLineDash(chemFade > 0.15 ? [] : [4, 5]);
        ctx.stroke();

        // Inner resonance ring
        ctx.beginPath();
        ctx.arc(cx, cy, ringRadius * 0.62, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(198, 40, 40, ${0.05 + chemFade * 0.65})`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        if (chemFade > 0.08) {
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k - Math.PI / 6;
            const vx = cx + Math.cos(a) * ringRadius;
            const vy = cy + Math.sin(a) * ringRadius;
            ctx.beginPath();
            ctx.arc(vx, vy, 2.3 * cScale, 0, Math.PI * 2);
            ctx.fillStyle = k % 2 === 0
              ? `rgba(198, 40, 40, ${chemFade * 0.9})`
              : `rgba(23, 37, 56, ${chemFade * 0.85})`;
            ctx.fill();
          }

          ctx.font = `600 ${width < 640 ? 9 : 10}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(198, 40, 40, ${chemFade * 0.92})`;
          ctx.fillText("C₆H₆ · HÜCKEL 4n+2 = 6", cx, cy + ringRadius + 16 * cScale);
        }
        ctx.restore();

        // Update and draw floating skeletal molecules
        for (const m of molecules) {
          m.x += m.vx;
          m.y += m.vy;
          m.angle += m.vAngle;

          if (m.x < -30) m.x = width + 30;
          if (m.x > width + 30) m.x = -30;
          if (m.y < 64) {
            m.y = 64;
            m.vy = Math.abs(m.vy);
          }
          if (m.y > height * 0.82) {
            m.y = height * 0.82;
            m.vy = -Math.abs(m.vy);
          }

          const dx = m.x - apertureX;
          const dy = m.y - apertureY;
          const dist = Math.hypot(dx, dy);

          let inBeam = false;
          if (dist < beamRange && dist > 18) {
            const mAngle = Math.atan2(dy, dx);
            let diff = Math.abs(mAngle - currentBeamAngle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff < beamSpread * 1.05) {
              inBeam = true;
            }
          }

          const targetGlow = inBeam ? Math.max(0.25, 1 - dist / (beamRange * 0.95)) : 0;
          m.glowFactor += (targetGlow - m.glowFactor) * 0.1;

          drawMolecule(m, m.glowFactor);
        }

        ctx.restore();
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      // DARK MODE: Soft volumetric starlight cone emerging from telescope objective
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

      // Minimal Deep-Sky Messier ("M") Eyepiece Easter Egg at -142 deg:
      // Replaces the arbitrary fake stick "M" with a real seasonal Messier catalog object
      // (M42 Orion Nebula, M51 Whirlpool, M13 Hercules Cluster, M31 Andromeda Galaxy)
      let angleDist = Math.abs(currentBeamAngle - restingAngle);
      while (angleDist > Math.PI) angleDist = Math.PI * 2 - angleDist;

      const isAligned = angleDist < 0.22;
      const targetFade = isAligned ? 0.85 : 0;
      constellationFadeRef.current += (targetFade - constellationFadeRef.current) * 0.06;
      const cFade = constellationFadeRef.current;

      const cScale = width < 640 ? 0.8 : 1;
      const minTopClearance = 96;
      const minCenterY = minTopClearance + 28 * cScale;
      const minLeftMargin = 54 * cScale + 18;
      const maxDistY = (pivotY - minCenterY) / Math.abs(Math.sin(restingAngle));
      const maxDistX = (pivotX - minLeftMargin) / Math.abs(Math.cos(restingAngle));
      const restingDist = Math.max(
        75,
        Math.min(Math.min(width, height) * 0.34, maxDistY, maxDistX),
      );
      const cx = pivotX + Math.cos(restingAngle) * restingDist;
      const cy = pivotY + Math.sin(restingAngle) * restingDist;

      const messier = getSeasonalMessierForLst(currentLstRef.current);

      // Draw Messier deep-sky eyepiece reticle ONLY when telescope aligns near -142 deg
      if (cFade > 0.02) {
        ctx.save();
        const retRadius = 26 * cScale;

        // Precision eyepiece target reticle ring + cardinal ticks
        ctx.beginPath();
        ctx.arc(cx, cy, retRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(186, 230, 253, ${cFade * 0.48})`;
        ctx.lineWidth = 0.9;
        ctx.setLineDash([3, 4]);
        ctx.stroke();
        ctx.setLineDash([]);

        const tickIn = retRadius - 5;
        const tickOut = retRadius + 5;
        ctx.beginPath();
        ctx.moveTo(cx - tickOut, cy);
        ctx.lineTo(cx - tickIn, cy);
        ctx.moveTo(cx + tickIn, cy);
        ctx.lineTo(cx + tickOut, cy);
        ctx.moveTo(cx, cy - tickOut);
        ctx.lineTo(cx, cy - tickIn);
        ctx.moveTo(cx, cy + tickIn);
        ctx.lineTo(cx, cy + tickOut);
        ctx.strokeStyle = `rgba(224, 242, 254, ${cFade * 0.6})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();

        // Deep-sky object rendering tailored to active seasonal Messier type
        if (messier.kind === "galaxy" || messier.kind === "spiral") {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(messier.kind === "galaxy" ? -0.45 : 0.25);
          const tiltRatio = messier.kind === "galaxy" ? 0.38 : 0.72;
          for (let ring = 1; ring <= 3; ring++) {
            const rr = (ring / 3) * (retRadius * 0.68);
            ctx.beginPath();
            ctx.ellipse(0, 0, rr, rr * tiltRatio, 0, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(224, 242, 254, ${cFade * (0.45 - ring * 0.09)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
          // Bright galactic core
          const coreGrad = ctx.createRadialGradient(0, 0, 0.5, 0, 0, 8 * cScale);
          coreGrad.addColorStop(0, `rgba(255, 255, 255, ${cFade * 0.95})`);
          coreGrad.addColorStop(0.5, `rgba(186, 230, 253, ${cFade * 0.35})`);
          coreGrad.addColorStop(1, "transparent");
          ctx.fillStyle = coreGrad;
          ctx.beginPath();
          ctx.arc(0, 0, 8 * cScale, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (messier.kind === "nebula") {
          // M42 Orion Nebula soft ionized glow + Trapezium 4-star core
          const nebGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, retRadius * 0.75);
          nebGrad.addColorStop(0, `rgba(224, 242, 254, ${cFade * 0.55})`);
          nebGrad.addColorStop(0.45, `rgba(244, 114, 182, ${cFade * 0.2})`);
          nebGrad.addColorStop(1, "transparent");
          ctx.fillStyle = nebGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, retRadius * 0.75, 0, Math.PI * 2);
          ctx.fill();

          const trap = [
            { x: -3.5, y: -2.5 },
            { x: 3.5, y: -3 },
            { x: -2.5, y: 3.5 },
            { x: 3, y: 2.5 },
          ];
          ctx.fillStyle = `rgba(255, 255, 255, ${cFade * 0.95})`;
          for (const tp of trap) {
            ctx.beginPath();
            ctx.arc(cx + tp.x * cScale, cy + tp.y * cScale, 1.35, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          // M13 Globular Cluster radial pinpricks
          const clusterGlow = ctx.createRadialGradient(cx, cy, 1, cx, cy, retRadius * 0.65);
          clusterGlow.addColorStop(0, `rgba(255, 255, 255, ${cFade * 0.55})`);
          clusterGlow.addColorStop(0.6, `rgba(186, 230, 253, ${cFade * 0.16})`);
          clusterGlow.addColorStop(1, "transparent");
          ctx.fillStyle = clusterGlow;
          ctx.beginPath();
          ctx.arc(cx, cy, retRadius * 0.65, 0, Math.PI * 2);
          ctx.fill();

          for (let k = 0; k < 14; k++) {
            const ang = k * 2.39996;
            const rad = Math.sqrt((k + 0.5) / 14) * retRadius * 0.58;
            ctx.beginPath();
            ctx.arc(
              cx + Math.cos(ang) * rad,
              cy + Math.sin(ang) * rad,
              k < 4 ? 1.4 : 1.0,
              0,
              Math.PI * 2
            );
            ctx.fillStyle = `rgba(255, 255, 255, ${cFade * 0.88})`;
            ctx.fill();
          }
        }

        // Clean Messier readout below reticle
        if (cFade > 0.12) {
          ctx.font = `600 ${width < 640 ? 8.5 : 9.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = "center";
          ctx.fillStyle = `rgba(186, 230, 253, ${cFade * 0.9})`;
          ctx.fillText(
            `${messier.code} · ${messier.name}`,
            cx,
            cy + retRadius + 14 * cScale
          );
        }
        ctx.restore();
      }

      // Render Background Stars with subtle illumination when under beam
      const isMobileView = width < 640;

      // Real Date-Driven Seasonal Constellations (APSIT 19.27°N · 72.97°E)
      let dLst = targetLstRef.current - currentLstRef.current;
      while (dLst > 180) dLst -= 360;
      while (dLst < -180) dLst += 360;
      currentLstRef.current = (((currentLstRef.current + dLst * 0.07) % 360) + 360) % 360;

      const skyConstellations = projectConstellationsForLst(
        currentLstRef.current,
        width,
        height
      );

      const inCenterLogoZone = (px: number, py: number) =>
        px > width * 0.28 &&
        px < width * 0.72 &&
        py > height * 0.28 &&
        py < height * 0.64;

      for (const sc of skyConstellations) {
        let maxStarLit = 0;
        for (const st of sc.stars) {
          if (!st.visible) continue;
          const dx = st.x - apertureX;
          const dy = st.y - apertureY;
          const dist = Math.hypot(dx, dy);
          if (dist < beamRange && dist > 20) {
            const ang = Math.atan2(dy, dx);
            let diff = Math.abs(ang - currentBeamAngle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff < beamSpread * 1.15) {
              const factor = Math.cos((diff / (beamSpread * 1.15)) * (Math.PI / 2));
              if (factor > maxStarLit) maxStarLit = factor;
            }
          }
        }

        const prevGlow = skyConstellationGlow[sc.id] ?? 0;
        const nextGlow = prevGlow + (maxStarLit - prevGlow) * 0.1;
        skyConstellationGlow[sc.id] = nextGlow;

        const baseVis = sc.visibilityAlpha * (isMobileView ? 0.82 : 1);
        const centerDamp = inCenterLogoZone(sc.centerX, sc.centerY) ? 0.38 : 1;
        // Whisper-quiet blueprint lines at rest so constellations stay airy, crisp when swept
        const lineAlpha = (0.1 + nextGlow * 0.64) * baseVis * centerDamp;

        // Draw authentic constellation lines
        ctx.save();
        ctx.beginPath();
        for (const [iA, iB] of sc.edges) {
          const sA = sc.stars[iA];
          const sB = sc.stars[iB];
          if (!sA || !sB || (!sA.visible && !sB.visible)) continue;
          ctx.moveTo(sA.x, sA.y);
          ctx.lineTo(sB.x, sB.y);
        }
        ctx.strokeStyle = `rgba(186, 230, 253, ${lineAlpha})`;
        ctx.lineWidth = 0.85 + nextGlow * 0.65;
        if (nextGlow < 0.25) {
          ctx.setLineDash([3, 5]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        // Draw real catalog stars scaled by apparent magnitude
        for (const st of sc.stars) {
          if (!st.visible) continue;
          const starSize = Math.max(1.2, Math.min(3.3, 2.55 - st.mag * 0.42));
          const starTwinkle = Math.sin(time * 2.4 + st.x * 0.05) * 0.12;
          const stAlpha = Math.min(
            1,
            (0.52 + starTwinkle + nextGlow * 0.48) * baseVis * (inCenterLogoZone(st.x, st.y) ? 0.55 : 1)
          );

          if (st.mag <= 1.7 || nextGlow > 0.2) {
            ctx.beginPath();
            ctx.arc(st.x, st.y, starSize * (2.2 + nextGlow * 1.1), 0, Math.PI * 2);
            ctx.fillStyle = `rgba(186, 230, 253, ${(0.14 + nextGlow * 0.26) * baseVis})`;
            ctx.fill();
          }

          if (st.mag <= 1.25 || nextGlow > 0.35) {
            const sp = starSize * (2.4 + nextGlow * 1.4);
            ctx.beginPath();
            ctx.moveTo(st.x - sp, st.y);
            ctx.lineTo(st.x + sp, st.y);
            ctx.moveTo(st.x, st.y - sp);
            ctx.lineTo(st.x, st.y + sp);
            ctx.strokeStyle = `rgba(224, 242, 254, ${(0.35 + nextGlow * 0.45) * baseVis})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(st.x, st.y, starSize, 0, Math.PI * 2);
          ctx.fillStyle = st.mag < 0.8 ? "#fef3c7" : "#ffffff";
          ctx.globalAlpha = stAlpha;
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        // Reveal constellation label when illuminated by the telescope beam (avoids clutter at rest)
        if (
          nextGlow > 0.12 &&
          !inCenterLogoZone(sc.centerX, sc.centerY) &&
          sc.centerY > 82 &&
          sc.centerY < height * 0.76
        ) {
          const lblAlpha = Math.min(0.95, nextGlow * 1.1) * baseVis;
          const lblText = `${sc.name.toUpperCase()} · ${Math.round(sc.avgAltDeg)}°`;
          ctx.font = `600 ${isMobileView ? 8.5 : 9.5}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillStyle = `rgba(224, 242, 254, ${lblAlpha})`;
          ctx.fillText(lblText, sc.centerX, sc.centerY + 14);
        }
        ctx.restore();
      }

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
