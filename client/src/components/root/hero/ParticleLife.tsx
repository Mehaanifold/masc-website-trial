"use client";

import { useEffect, useRef } from "react";
import { getTelescopeAngleRad } from "@/store/telescope";

const colors = ["#b74328", "#347b7b", "#3f6395", "#ae741b"];
// Terracotta chases teal, teal chases blue, blue chases ochre, and ochre chases terracotta.
const interaction = [
  [0.34, 0.91, -0.36, -0.69],
  [-0.61, 0.26, 0.88, 0.23],
  [-0.27, -0.67, 0.35, 0.93],
  [0.86, 0.18, -0.65, 0.29],
];
const turn = [0.31, -0.22, 0.34, -0.26];
const frameDuration = 1000 / 60;
const halfBeamAngle = 0.2;
const beamWidth = Math.tan(halfBeamAngle);

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  glow: number;
}

interface Gaze {
  x: number;
  y: number;
  angle: number;
  dx: number;
  dy: number;
  range: number;
}

function seedParticles(width: number, height: number): Particle[] {
  const mobile = width < 640;
  const count = mobile
    ? Math.max(88, Math.min(155, Math.round(width * height / 2350)))
    : Math.max(205, Math.min(465, Math.round(width * height / 3000)));
  const centers = [[0.17, 0.33], [0.22, 0.78], [0.81, 0.41], [0.77, 0.73]];

  return Array.from({ length: count }, (_, index) => {
    const color = index % colors.length;
    const group = centers[Math.floor(index / colors.length) % centers.length];
    const clustered = Math.random() < 0.59;
    const angle = Math.random() * Math.PI * 2;
    const distance = Math.sqrt(Math.random());

    return {
      x: width * (clustered ? group[0] + Math.cos(angle) * distance * 0.12 : Math.random()),
      y: height * (clustered ? group[1] + Math.sin(angle) * distance * 0.16 : Math.random()),
      vx: (Math.random() - 0.5) * 0.45 - (clustered ? Math.sin(angle) * 0.32 : 0),
      vy: (Math.random() - 0.5) * 0.45 + (clustered ? Math.cos(angle) * 0.32 : 0),
      color,
      size: (mobile ? 1.5 : 1.8) + Math.random() * 1.4,
      glow: 0,
    };
  });
}

function advance(particles: Particle[], width: number, height: number, step: number, gaze: Gaze | null) {
  const range = Math.min(108, Math.max(58, width * 0.14));
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const rangeSquared = range * range;
  const core = range * 0.30;
  const damping = Math.pow(0.92, step);
  const force = 0.14 * step;

  for (let i = 0; i < particles.length; i++) {
    const a = particles[i];
    for (let j = i + 1; j < particles.length; j++) {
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
      // Repel at contact. At longer distances the color rules govern the pair.
      const repulsion = distance < core ? (distance / core - 1) * 1.8 : 0;
      const envelope = 1 - Math.abs(2 * (distance - core) / (range - core) - 1);
      const attraction = distance < core ? 0 : envelope;
      const x = dx / distance * force;
      const y = dy / distance * force;
      const attractB = interaction[a.color][b.color] * attraction;
      const attractA = interaction[b.color][a.color] * attraction;
      // A sideways force on the chasing color bends its path around the escaping group.
      const aroundB = a.color === b.color ? 0 : Math.max(0, attractB) * turn[a.color];
      const aroundA = a.color === b.color ? 0 : Math.max(0, attractA) * turn[b.color];
      a.vx += x * (repulsion + attractB) - y * aroundB;
      a.vy += y * (repulsion + attractB) + x * aroundB;
      b.vx -= x * (repulsion + attractA) - y * aroundA;
      b.vy -= y * (repulsion + attractA) + x * aroundA;
    }
  }

  for (const particle of particles) {
    let light = 0;
    if (gaze) {
      const x = particle.x - gaze.x;
      const y = particle.y - gaze.y;
      const ahead = x * gaze.dx + y * gaze.dy;
      const side = y * gaze.dx - x * gaze.dy;
      const radius = ahead * beamWidth;
      if (ahead > 0 && ahead < gaze.range && Math.abs(side) < radius) {
        light = (1 - Math.abs(side) / radius) * (1 - ahead / gaze.range);
        const pull = (side / radius) * light * 0.74 * step;
        particle.vx += gaze.dy * pull + gaze.dx * light * 0.18 * step;
        particle.vy -= gaze.dx * pull - gaze.dy * light * 0.18 * step;
      }
    }
    particle.glow += (light - particle.glow) * Math.min(1, step * 0.18);
    particle.vx *= damping;
    particle.vy *= damping;
    const speed = Math.hypot(particle.vx, particle.vy);
    if (speed > 2.05) {
      particle.vx *= 2.05 / speed;
      particle.vy *= 2.05 / speed;
    }
    particle.x = (particle.x + particle.vx * step + width) % width;
    particle.y = (particle.y + particle.vy * step + height) % height;
  }
}

export function ParticleLife() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let visible = false;
    let frame: number | null = null;
    let lastFrame: number | null = null;

    const readGaze = (): Gaze | null => {
      const aperture = document.getElementById("masc-telescope-aperture");
      if (!aperture) return null;
      const lens = aperture.getBoundingClientRect();
      const bounds = canvas.getBoundingClientRect();
      const angle = getTelescopeAngleRad();
      return {
        x: lens.left + lens.width / 2 - bounds.left,
        y: lens.top + lens.height / 2 - bounds.top,
        angle,
        dx: Math.cos(angle),
        dy: Math.sin(angle),
        range: Math.min(width * 0.9, height * 1.08),
      };
    };

    const draw = (gaze: Gaze | null = null) => {
      ctx.clearRect(0, 0, width, height);
      if (gaze) {
        const { x, y, angle, range } = gaze;
        const light = ctx.createRadialGradient(x, y, 0, x, y, range);
        light.addColorStop(0, "rgba(52, 123, 123, .23)");
        light.addColorStop(0.35, "rgba(63, 99, 149, .12)");
        light.addColorStop(1, "rgba(52, 123, 123, 0)");
        ctx.globalAlpha = 1;
        ctx.fillStyle = light;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.arc(x, y, range, angle - halfBeamAngle, angle + halfBeamAngle);
        ctx.closePath();
        ctx.fill();
      }

      const titleWidth = Math.min(430, width * 0.54);
      const titleHeight = Math.min(172, height * 0.31);
      for (const particle of particles) {
        const titleX = (particle.x - width / 2) / titleWidth;
        const titleY = (particle.y - height * 0.52) / titleHeight;
        const fade = Math.min(1, titleX * titleX + titleY * titleY);
        const glow = gaze ? particle.glow : 0;
        ctx.fillStyle = colors[particle.color];
        if (glow > 0.08) {
          ctx.globalAlpha = glow * (0.09 + fade * 0.27);
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.size + glow * 4.2, 0, 2 * Math.PI);
          ctx.fill();
        }
        ctx.globalAlpha = Math.min(1, 0.16 + fade * (0.70 + glow * 0.34));
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size + glow * 0.8, 0, 2 * Math.PI);
        ctx.fill();
      }
    };

    const canAnimate = () => visible && !reducedMotion.matches && !document.hidden;
    const tick = (timestamp: number) => {
      frame = null;
      if (!canAnimate()) return;
      const elapsed = lastFrame === null ? frameDuration : timestamp - lastFrame;
      if (elapsed >= frameDuration * 0.9) {
        lastFrame = timestamp;
        const gaze = readGaze();
        advance(particles, width, height, Math.min(2, elapsed / frameDuration), gaze);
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
      }
    };

    const resize = new ResizeObserver(([entry]) => {
      const nextWidth = Math.max(1, entry.contentRect.width);
      const nextHeight = Math.max(1, entry.contentRect.height);
      const scale = Math.min(2, window.devicePixelRatio || 1);
      const crossesMobile = (width < 640) !== (nextWidth < 640);
      if (!particles.length || crossesMobile) {
        particles = seedParticles(nextWidth, nextHeight);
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
      const reach = width < 640 ? 92 : 134;
      for (const particle of particles) {
        const dx = particle.x - x;
        const dy = particle.y - y;
        const distance = Math.hypot(dx, dy);
        if (distance < 0.01 || distance > reach) continue;
        const impulse = (1 - distance / reach) * 4.2;
        particle.vx += dx / distance * impulse;
        particle.vy += dy / distance * impulse;
      }
    };
    canvas.addEventListener("click", scatter);
    reducedMotion.addEventListener("change", updateMotionPreference);
    document.addEventListener("visibilitychange", syncAnimation);
    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      canvas.removeEventListener("click", scatter);
      reducedMotion.removeEventListener("change", updateMotionPreference);
      document.removeEventListener("visibilitychange", syncAnimation);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 z-0 h-full w-full" />;
}
