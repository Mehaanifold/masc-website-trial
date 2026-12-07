"use client";

import { useEffect, useRef } from "react";
import { DEFAULT_TEAM_NAMES } from "@/lib/teamColors";
import {
  getTelescopeAngleRad,
  getTelescopeGlintProgress,
  setParticleClusterTarget,
} from "@/store/telescope";
import { useThemeStore } from "@/store/theme";

// Fixed 4-species palette (gold, pale blue, teal, and red) matching MASC's theme tokens
export const DARK_SPECIES_COLORS = ["#E8B84B", "#93C5FD", "#4FB59A", "#E5383B"] as const;
export const LIGHT_SPECIES_COLORS = ["#C98A1B", "#60A5FA", "#0D9488", "#C62828"] as const;
const SPECIES_PATTERN = [0, 1, 0, 2, 0, 1, 3, 0, 2, 1, 0, 2, 3, 1, 0, 2];
const SPECIES_COUNT = 4;

const frameDuration = 1000 / 60;
const halfBeamAngle = 0.22;
const beamWidth = Math.tan(halfBeamAngle);

let sessionMatrix: number[][] | null = null;

function getSessionMatrix(): number[][] {
  if (!sessionMatrix) {
    sessionMatrix = Array.from({ length: SPECIES_COUNT }, () =>
      Array.from({ length: SPECIES_COUNT }, () => Math.random() * 2 - 1)
    );
  }
  return sessionMatrix;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  team: string;
  size: number;
  glow: number;
  spark: number;
  teamGlow: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

interface Gaze {
  x: number;
  y: number;
  angle: number;
  dx: number;
  dy: number;
  range: number;
  angularSpeed: number;
}

export interface ParticleLifeProps {
  mode?: "hero" | "team";
  teams?: string[];
  highlightedTeam?: string | null;
  highlightedColor?: string | null;
}

function seedParticles(width: number, height: number, teams: string[]): Particle[] {
  const mobile = width < 640;
  const count = mobile
    ? Math.max(160, Math.min(260, Math.round((width * height) / 1400)))
    : Math.max(380, Math.min(700, Math.round((width * height) / 1800)));
  const teamPool = teams.length > 0 ? teams : DEFAULT_TEAM_NAMES;

  return Array.from({ length: count }, (_, index) => {
    const color = SPECIES_PATTERN[index % SPECIES_PATTERN.length];
    const team = teamPool[index % teamPool.length];

    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      color,
      team,
      size: (mobile ? 1.55 : 1.8) + Math.random() * 1.15,
      glow: 0,
      spark: 0,
      teamGlow: 0,
    };
  });
}

function advance(
  particles: Particle[],
  interaction: number[][],
  ripples: Ripple[],
  width: number,
  height: number,
  step: number,
  gaze: Gaze | null,
  activeTeam: string | null,
  gridBuckets: number[][]
) {
  const range = Math.min(86, Math.max(54, width * 0.11));
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const rangeSquared = range * range;
  const core = range * 0.30;
  const damping = Math.pow(0.88, step);
  const force = 0.14 * step;

  // Uniform spatial hash grid keeps O(N) pair checks at higher particle counts
  const cols = Math.max(1, Math.floor(width / range));
  const rows = Math.max(1, Math.floor(height / range));
  const cellW = width / cols;
  const cellH = height / rows;
  const totalCells = cols * rows;

  while (gridBuckets.length < totalCells) gridBuckets.push([]);
  for (let c = 0; c < totalCells; c++) gridBuckets[c].length = 0;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(p.x / cellW)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cellH)));
    gridBuckets[cy * cols + cx].push(i);
  }

  for (let i = 0; i < particles.length; i++) {
    const a = particles[i];
    const cx = Math.min(cols - 1, Math.max(0, Math.floor(a.x / cellW)));
    const cy = Math.min(rows - 1, Math.max(0, Math.floor(a.y / cellH)));

    for (let oy = -1; oy <= 1; oy++) {
      if (oy === 1 && rows < 3) continue;
      if (oy === -1 && rows < 2) continue;
      const ny = (cy + oy + rows) % rows;
      const rowOffset = ny * cols;

      for (let ox = -1; ox <= 1; ox++) {
        if (ox === 1 && cols < 3) continue;
        if (ox === -1 && cols < 2) continue;
        const nx = (cx + ox + cols) % cols;
        const bucket = gridBuckets[rowOffset + nx];

        for (let k = 0; k < bucket.length; k++) {
          const j = bucket[k];
          if (j <= i) continue;
          const b = particles[j];

          let dx = b.x - a.x;
          if (dx > halfWidth) dx -= width;
          if (dx < -halfWidth) dx += width;
          if (Math.abs(dx) >= range) continue;

          let dy = b.y - a.y;
          if (dy > halfHeight) dy -= height;
          if (dy < -halfHeight) dy += height;
          const squared = dx * dx + dy * dy;
          if (squared >= rangeSquared || squared < 0.01) continue;

          const distance = Math.sqrt(squared);
          const repulsion = distance < core ? (distance / core - 1) * 1.85 : 0;
          const envelope = 1 - Math.abs((2 * (distance - core)) / (range - core) - 1);
          const attraction = distance < core ? 0 : envelope;
          const x = (dx / distance) * force;
          const y = (dy / distance) * force;
          const attractB = interaction[a.color][b.color] * attraction;
          const attractA = interaction[b.color][a.color] * attraction;

          a.vx += x * (repulsion + attractB);
          a.vy += y * (repulsion + attractB);
          b.vx -= x * (repulsion + attractA);
          b.vy -= y * (repulsion + attractA);
        }
      }
    }
  }

  // Release beam grip when telescope sweeps quickly so particles don't cling to a moving beam
  const motionRelease = gaze ? 1 / (1 + gaze.angularSpeed * 20) : 1;

  for (const particle of particles) {
    let light = 0;

    if (gaze) {
      const x = particle.x - gaze.x;
      const y = particle.y - gaze.y;
      const ahead = x * gaze.dx + y * gaze.dy;
      const side = y * gaze.dx - x * gaze.dy;
      const coneRadius = Math.max(14, ahead * beamWidth);
      const captureRadius = coneRadius * 1.25;

      if (ahead > 4 && ahead < gaze.range && Math.abs(side) < captureRadius) {
        const edgeRatio = side / captureRadius;
        const absRatio = Math.abs(edgeRatio);
        const longitudinal = 1 - ahead / gaze.range;

        light = (1 - Math.min(1, absRatio)) * (0.25 + 0.75 * longitudinal);

        // Gentle inward pull outside the centerline corridor + outward stream along the beam
        const corridorPull = absRatio > 0.18
          ? Math.sign(side) * (absRatio - 0.18) * 1.1 * longitudinal * motionRelease * step
          : 0;
        const opticalWind = (0.22 + 0.18 * (1 - absRatio)) * longitudinal * step;

        particle.vx += gaze.dy * corridorPull + gaze.dx * opticalWind;
        particle.vy -= gaze.dx * corridorPull - gaze.dy * opticalWind;
      }
    }

    const isTeamMatch = Boolean(activeTeam && particle.team === activeTeam);
    const targetTeamGlow = isTeamMatch ? 1 : 0;
    particle.teamGlow += (targetTeamGlow - particle.teamGlow) * Math.min(1, step * 0.16);
    particle.glow += (light - particle.glow) * Math.min(1, step * 0.22);
    if (particle.spark > 0.005) {
      particle.spark *= Math.pow(0.93, step);
    } else {
      particle.spark = 0;
    }

    particle.vx *= damping;
    particle.vy *= damping;

    const maxSpeed = 2.4;
    const speed = Math.hypot(particle.vx, particle.vy);
    if (speed > maxSpeed) {
      particle.vx *= maxSpeed / speed;
      particle.vy *= maxSpeed / speed;
    }
    particle.x = (particle.x + particle.vx * step + width) % width;
    particle.y = (particle.y + particle.vy * step + height) % height;
  }

  for (let i = ripples.length - 1; i >= 0; i--) {
    const ripple = ripples[i];
    ripple.radius += (ripple.maxRadius - ripple.radius) * Math.min(1, 0.14 * step) + 1.4 * step;
    ripple.alpha *= Math.pow(0.91, step);
    if (ripple.alpha < 0.02 || ripple.radius >= ripple.maxRadius) {
      ripples.splice(i, 1);
    }
  }
}

export function ParticleLife({
  mode = "hero",
  teams = DEFAULT_TEAM_NAMES,
  highlightedTeam = null,
  highlightedColor = null,
}: ParticleLifeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useThemeStore();
  const isLightRef = useRef(theme === "light");
  const matrixRef = useRef<number[][] | null>(null);
  const teamRef = useRef<{ team: string | null; color: string | null }>({
    team: highlightedTeam ? highlightedTeam.toLowerCase() : null,
    color: highlightedColor,
  });
  const teamsListRef = useRef<string[]>(teams.map((t) => t.toLowerCase()));
  const redrawRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isLightRef.current = theme === "light";
    redrawRef.current?.();
  }, [theme]);

  useEffect(() => {
    teamRef.current = {
      team: highlightedTeam ? highlightedTeam.toLowerCase() : null,
      color: highlightedColor,
    };
    redrawRef.current?.();
  }, [highlightedTeam, highlightedColor]);

  useEffect(() => {
    const normalized = teams.map((t) => t.toLowerCase());
    teamsListRef.current = normalized.length > 0 ? normalized : DEFAULT_TEAM_NAMES;
  }, [teams]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!matrixRef.current) matrixRef.current = getSessionMatrix();
    const gridBuckets: number[][] = [];
    const ripples: Ripple[] = [];
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let visible = false;
    let frame: number | null = null;
    let lastFrame: number | null = null;
    let lastBeamAngle: number | null = null;
    let lastClusterSampleAt = 0;
    let lockedCellIndex = -1;
    let lockedCellSetAt = 0;

    const sampleDensestCluster = (now: number) => {
      if (mode !== "hero" || width <= 1 || height <= 1) return;
      if (now - lastClusterSampleAt < 350) return;
      lastClusterSampleAt = now;

      const range = Math.min(86, Math.max(54, width * 0.11));
      const cols = Math.max(1, Math.floor(width / range));
      const rows = Math.max(1, Math.floor(height / range));
      const totalCells = cols * rows;
      const bounds = canvas.getBoundingClientRect();
      const pivot = document.getElementById("masc-telescope-pivot");
      const pRect = pivot?.getBoundingClientRect();
      const px = pRect ? pRect.left + pRect.width / 2 - bounds.left : width * 0.5;
      const py = pRect ? pRect.top + pRect.height / 2 - bounds.top : height * 0.44;

      const isCellValid = (cellIdx: number) => {
        const bucket = gridBuckets[cellIdx];
        if (!bucket || bucket.length < 4) return null;
        let sx = 0;
        let sy = 0;
        for (let k = 0; k < bucket.length; k++) {
          const p = particles[bucket[k]];
          sx += p.x;
          sy += p.y;
        }
        const cx = sx / bucket.length;
        const cy = sy / bucket.length;
        if (cy < 56 || cy > height - 115) return null;
        const dx = cx - px;
        const dy = cy - py;
        if (Math.hypot(dx, dy) < 95) return null;
        const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
        if (deg > 40 && deg < 140) return null;
        return { cx, cy, count: bucket.length };
      };

      // Keep tracking the current cell if it still holds a solid cluster (prevents jitter)
      if (lockedCellIndex >= 0 && lockedCellIndex < totalCells && now - lockedCellSetAt < 7500) {
        const current = isCellValid(lockedCellIndex);
        if (current && current.count >= 5) {
          setParticleClusterTarget({
            clientX: bounds.left + current.cx,
            clientY: bounds.top + current.cy,
            updatedAt: Date.now(),
          });
          return;
        }
      }

      let bestIdx = -1;
      let bestPoint: { cx: number; cy: number; count: number } | null = null;
      for (let i = 0; i < totalCells; i++) {
        if (i === lockedCellIndex) continue;
        const candidate = isCellValid(i);
        if (candidate && (!bestPoint || candidate.count > bestPoint.count)) {
          bestIdx = i;
          bestPoint = candidate;
        }
      }

      if (bestPoint) {
        lockedCellIndex = bestIdx;
        lockedCellSetAt = now;
        setParticleClusterTarget({
          clientX: bounds.left + bestPoint.cx,
          clientY: bounds.top + bestPoint.cy,
          updatedAt: Date.now(),
        });
      }
    };

    const readGaze = (step = 1): Gaze | null => {
      if (mode !== "hero") return null;
      const pivot = document.getElementById("masc-telescope-pivot");
      const aperture = document.getElementById("masc-telescope-aperture");
      if (!aperture) return null;
      const lens = aperture.getBoundingClientRect();
      const bounds = canvas.getBoundingClientRect();
      const x = lens.left + lens.width / 2 - bounds.left;
      const y = lens.top + lens.height / 2 - bounds.top;

      let angle = getTelescopeAngleRad();
      if (pivot) {
        const base = pivot.getBoundingClientRect();
        const px = base.left + base.width / 2 - bounds.left;
        const py = base.top + base.height / 2 - bounds.top;
        const dx = x - px;
        const dy = y - py;
        if (dx * dx + dy * dy > 1) {
          angle = Math.atan2(dy, dx);
        }
      }

      let angularSpeed = 0;
      if (lastBeamAngle !== null && step > 0) {
        const rawDelta = Math.abs(angle - lastBeamAngle);
        const wrappedDelta = Math.min(rawDelta, Math.PI * 2 - rawDelta);
        angularSpeed = wrappedDelta / step;
      }
      lastBeamAngle = angle;

      return {
        x,
        y,
        angle,
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        range: Math.min(width * 0.92, height * 1.1),
        angularSpeed,
      };
    };

    const draw = (gaze: Gaze | null = null) => {
      const isLight = isLightRef.current;
      const palette = isLight ? LIGHT_SPECIES_COLORS : DARK_SPECIES_COLORS;
      const activeTeamState = teamRef.current;
      const hasHighlightedTeam = Boolean(activeTeamState.team && activeTeamState.color);

      ctx.clearRect(0, 0, width, height);
      if (gaze) {
        const { x, y, angle, range } = gaze;
        const light = ctx.createRadialGradient(x, y, 0, x, y, range);
        light.addColorStop(0, isLight ? "rgba(13, 148, 136, .20)" : "rgba(147, 197, 253, .22)");
        light.addColorStop(0.38, isLight ? "rgba(96, 165, 250, .12)" : "rgba(79, 181, 154, .11)");
        light.addColorStop(1, "rgba(96, 165, 250, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, range, angle - halfBeamAngle, angle + halfBeamAngle);
        ctx.closePath();
        ctx.fill();

        const glint = getTelescopeGlintProgress();
        if (glint > 0) {
          const ease = 1 - Math.pow(1 - glint, 3);
          const fadeOut = 1 - glint;
          ctx.strokeStyle = isLight ? "rgba(13, 148, 136, 0.85)" : "rgba(186, 230, 253, 0.9)";
          ctx.lineWidth = 1.6 * fadeOut + 0.4;
          ctx.globalAlpha = fadeOut * 0.72;
          ctx.beginPath();
          ctx.arc(x, y, 3.5 + ease * 17, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = isLight ? "#0D9488" : "#FFFFFF";
          ctx.globalAlpha = fadeOut * 0.65;
          ctx.beginPath();
          ctx.arc(x, y, 4.5 * fadeOut + 1.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      for (const ripple of ripples) {
        ctx.globalAlpha = ripple.alpha;
        ctx.strokeStyle = isLight ? "rgba(13, 148, 136, 0.55)" : "rgba(147, 197, 253, 0.65)";
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(ripple.x, ripple.y, ripple.radius, 0, 2 * Math.PI);
        ctx.stroke();
      }

      const titleWidth = Math.min(430, width * 0.54);
      const titleHeight = Math.min(172, height * 0.31);

      for (const particle of particles) {
        let fade = 1;
        if (mode === "hero") {
          const titleX = (particle.x - width / 2) / titleWidth;
          const titleY = (particle.y - height * 0.52) / titleHeight;
          fade = Math.min(1, titleX * titleX + titleY * titleY);
        }

        const glow = gaze ? particle.glow : 0;
        const energy = Math.max(glow, particle.spark);
        const teamGlow = particle.teamGlow;
        const isTeamActive = teamGlow > 0.05 && Boolean(activeTeamState.color);
        // Particles always keep their fixed species color so emergent rules stay legible
        const baseColor = palette[particle.color];

        if (energy > 0.08) {
          ctx.fillStyle = baseColor;
          ctx.globalAlpha = energy * (0.16 + fade * 0.36);
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size + energy * 4.8, 0, 2 * Math.PI);
          ctx.fill();
        }

        if (isTeamActive && activeTeamState.color) {
          ctx.fillStyle = activeTeamState.color;
          ctx.globalAlpha = teamGlow * (isLight ? 0.16 : 0.24);
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size + teamGlow * 6.8, 0, 2 * Math.PI);
          ctx.fill();
        }

        const dimFactor = hasHighlightedTeam && !isTeamActive ? 0.42 : 1;
        const speciesBoost = particle.color === 3 ? 0.1 : 0;
        const baseAlpha = mode === "hero"
          ? Math.min(1, 0.20 + fade * (0.68 + speciesBoost + energy * 0.34))
          : Math.min(1, (isLight ? 0.76 : 0.72) + speciesBoost + particle.spark * 0.28);
        ctx.globalAlpha = Math.min(1, isTeamActive ? 0.96 : baseAlpha * dimFactor);
        ctx.fillStyle = baseColor;
        const radius = particle.size + energy * 0.95 + teamGlow * 0.9;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, radius, 0, 2 * Math.PI);
        ctx.fill();

        // Team-colored outer ring preserves fixed species color inside the core
        if (isTeamActive && activeTeamState.color) {
          ctx.globalAlpha = Math.min(1, teamGlow * 0.95);
          ctx.strokeStyle = activeTeamState.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, radius + 2.4 + teamGlow * 1.4, 0, 2 * Math.PI);
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };

    const canAnimate = () => visible && !reducedMotion.matches && !document.hidden;
    redrawRef.current = () => {
      if (reducedMotion.matches && width > 1 && height > 1) {
        const activeTeam = teamRef.current.team;
        for (const p of particles) {
          p.teamGlow = activeTeam && p.team === activeTeam ? 1 : 0;
        }
        draw(readGaze());
      }
    };
    const tick = (timestamp: number) => {
      frame = null;
      if (!canAnimate()) return;
      const elapsed = lastFrame === null ? frameDuration : timestamp - lastFrame;
      if (elapsed >= frameDuration * 0.9) {
        lastFrame = timestamp;
        const step = Math.min(2, elapsed / frameDuration);
        const gaze = readGaze(step);
        const matrix = matrixRef.current ?? getSessionMatrix();
        advance(particles, matrix, ripples, width, height, step, gaze, teamRef.current.team, gridBuckets);
        sampleDensestCluster(timestamp);
        draw(gaze);
      }
      frame = requestAnimationFrame(tick);
    };

    const updateMotionPreference = () => {
      if (reducedMotion.matches) draw();
      syncAnimation();
    };
    const syncAnimation = () => {
      if (canAnimate()) {
        if (frame === null) frame = requestAnimationFrame(tick);
      } else {
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
        lastFrame = null;
        lastBeamAngle = null;
      }
    };

    const resize = new ResizeObserver(([entry]) => {
      const nextWidth = Math.max(1, entry.contentRect.width);
      const nextHeight = Math.max(1, entry.contentRect.height);
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const crossesMobile = (width < 640) !== (nextWidth < 640);
      if (!particles.length || crossesMobile) {
        particles = seedParticles(nextWidth, nextHeight, teamsListRef.current);
      } else {
        for (const particle of particles) {
          particle.x *= nextWidth / width;
          particle.y *= nextHeight / height;
        }
      }
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw();
    });
    resize.observe(canvas);

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncAnimation();
    });
    intersection.observe(canvas);

    const scatter = (event: MouseEvent) => {
      if (!canAnimate()) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const reach = width < 640 ? 96 : 142;
      ripples.push({ x, y, radius: 6, maxRadius: reach * 0.72, alpha: 0.55 });
      if (ripples.length > 5) ripples.shift();

      for (const particle of particles) {
        const dx = particle.x - x;
        const dy = particle.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance < 0.01 || distance > reach) continue;
        const strength = 1 - distance / reach;
        const impulse = strength * 4.4;
        particle.vx += (dx / distance) * impulse;
        particle.vy += (dy / distance) * impulse;
        particle.spark = Math.max(particle.spark, strength);
      }
    };
    canvas.addEventListener("click", scatter);
    reducedMotion.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", syncAnimation);
    return () => {
      redrawRef.current = null;
      if (mode === "hero") setParticleClusterTarget(null);
      if (frame !== null) cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("click", scatter);
      reducedMotion.removeEventListener("change", updateMotionPreference);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, [mode]);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 h-full w-full" />;
}
