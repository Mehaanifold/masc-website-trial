"use client";

import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { constellationLines } from "@/lib/constellationLines";
import { getThaneSky, wrapAzimuth, type SkyPoint } from "@/lib/skyCatalog";
import { useSkyStore } from "@/store/sky";
import { setSkyTourStops, useTelescopeSpotlightStore, type SkyTourStop } from "@/store/telescope";

const constellationByStarId = new Map<string, string>();
for (const { name, chains } of constellationLines) {
  for (const chain of chains) {
    for (const hr of chain) {
      const id = `HR ${hr}`;
      if (!constellationByStarId.has(id)) constellationByStarId.set(id, name);
    }
  }
}

export interface SkyView {
  heading: number;
  elevation: number;
}

export const DEFAULT_SKY_VIEW: SkyView = { heading: 180, elevation: 48 };
const radians = Math.PI / 180;
const nearPlane = 0.05;
const keySteps: Record<string, readonly [number, number]> = {
  ArrowLeft: [-10, 0],
  ArrowRight: [10, 0],
  ArrowUp: [0, 10],
  ArrowDown: [0, -10],
};

interface CameraPoint {
  right: number;
  up: number;
  depth: number;
}

function clipSegment(a: CameraPoint, b: CameraPoint): [CameraPoint, CameraPoint] | null {
  if (a.depth < nearPlane && b.depth < nearPlane) return null;
  if (a.depth >= nearPlane && b.depth >= nearPlane) return [a, b];

  const t = (nearPlane - a.depth) / (b.depth - a.depth);
  const clipped = {
    right: a.right + (b.right - a.right) * t,
    up: a.up + (b.up - a.up) * t,
    depth: nearPlane,
  };
  return a.depth < nearPlane ? [clipped, b] : [a, clipped];
}

export function ThaneSkyPanorama({ view, setView }: {
  view: SkyView;
  setView: Dispatch<SetStateAction<SkyView>>;
}) {
  const date = useSkyStore((state) => state.showFeatured ? (state.featuredDate ?? state.eventDate) : state.tonight);
  return <ThaneSkyChart date={date} view={view} setView={setView} telescope />;
}

export function ThaneSkyChart({ date, time, view, setView, telescope = false, showLines = true, showNames = true }: {
  date: string | null;
  time?: string;
  view: SkyView;
  setView: Dispatch<SetStateAction<SkyView>>;
  telescope?: boolean;
  showLines?: boolean;
  showNames?: boolean;
}) {
  const points = useMemo(() => date ? getThaneSky(date, time) : [], [date, time]);
  const [target, setTarget] = useState<string | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [{ width, height }, setSize] = useState({ width: 1, height: 1 });
  const focalLength = Math.min(width, height) * 0.5;

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const resize = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.max(1, width), height: Math.max(1, height) });
    });
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    if (!telescope) return;
    const pivot = document.getElementById("masc-telescope-pivot");
    const aperture = document.getElementById("masc-telescope-aperture");
    const chart = frame.current;
    if (!chart || !pivot || !aperture) return;
    let tick = 0;
    let lastTarget: string | null = null;
    function followBeam() {
      if (!chart || !pivot || !aperture) return;
      const bounds = chart.getBoundingClientRect();
      const base = pivot.getBoundingClientRect();
      const tip = aperture.getBoundingClientRect();
      const x = tip.left + tip.width / 2 - bounds.left;
      const y = tip.top + tip.height / 2 - bounds.top;
      const dx = x - (base.left + base.width / 2 - bounds.left);
      const dy = y - (base.top + base.height / 2 - bounds.top);
      const length = Math.hypot(dx, dy);
      const maxRange = Math.min(bounds.width, bounds.height) * .95;
      let nextTarget: string | null = null;
      let bestScore = Infinity;
      if (length > 0 && bounds.top < window.innerHeight && bounds.bottom > 0) {
        for (const marker of chart.querySelectorAll<SVGElement>("[data-target-id]")) {
          const offsetX = Number(marker.dataset.targetX) - x;
          const offsetY = Number(marker.dataset.targetY) - y;
          const distance = Math.hypot(offsetX, offsetY);
          const forward = (offsetX * dx + offsetY * dy) / length;
          const across = Math.abs(offsetX * dy - offsetY * dx) / length;
          if (forward < 16 || distance > maxRange || across > Math.max(7, forward * .12)) continue;
          const score = across / forward + distance / maxRange * .025;
          if (score < bestScore) {
            bestScore = score;
            nextTarget = marker.dataset.targetId ?? null;
          }
        }
      }
      if (lastTarget !== nextTarget) {
        lastTarget = nextTarget;
        setTarget(nextTarget);
        const marker = nextTarget
          ? chart.querySelector<SVGElement>(`[data-target-id="${CSS.escape(nextTarget)}"]`)
          : null;
        useTelescopeSpotlightStore.getState().setSkyBeamLabel(marker?.dataset.targetLabel ?? null);
      }
      tick = requestAnimationFrame(followBeam);
    }
    tick = requestAnimationFrame(followBeam);
    return () => {
      cancelAnimationFrame(tick);
      useTelescopeSpotlightStore.getState().setSkyBeamLabel(null);
    };
  }, [telescope]);

  function pan(horizontal: number, vertical: number) {
    setView((previous) => ({
      heading: wrapAzimuth(previous.heading + horizontal),
      elevation: Math.max(0, Math.min(90, previous.elevation + vertical)),
    }));
  }

  const pitch = view.elevation * radians;
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);

  function toCamera(point: SkyPoint): CameraPoint {
    const azimuth = (point.azimuth - view.heading) * radians;
    const altitude = point.altitude * radians;
    const ahead = Math.cos(altitude) * Math.cos(azimuth);
    const vertical = Math.sin(altitude);
    return {
      right: Math.cos(altitude) * Math.sin(azimuth),
      up: vertical * cosPitch - ahead * sinPitch,
      depth: ahead * cosPitch + vertical * sinPitch,
    };
  }

  const toScreen = (point: CameraPoint) => ({
    x: width / 2 + focalLength * point.right / point.depth,
    y: height / 2 - focalLength * point.up / point.depth,
  });
  const inFrame = ({ x, y }: { x: number; y: number }) => x >= 0 && x <= width && y >= 0 && y <= height;
  const canShowLabel = (x: number, y: number) => {
    if (!telescope) return true;
    if (y < 56) return false;
    const inTitleBand = y > height * 0.35 && y < height * 0.73;
    const behindTitle = width < 640 || (x > width * 0.28 && x < width * 0.72);
    return !(inTitleBand && behindTitle);
  };
  const positioned = useMemo(
    () => points.map((point) => ({ point, camera: toCamera(point) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [points, view.heading, view.elevation]
  );
  const stars = new Map(positioned.map(({ point, camera }) => [point.id, camera]));

  useEffect(() => {
    if (!telescope) return;
    const chart = frame.current;
    if (!chart || width <= 1 || height <= 1) return;

    const bounds = chart.getBoundingClientRect();
    const pointById = new Map(positioned.map(({ point, camera }) => [point.id, { point, camera }]));
    const stops: SkyTourStop[] = [];
    const seenIds = new Set<string>();

    const toClientIfEligible = (id: string, fallbackLabel: string): SkyTourStop | null => {
      const entry = pointById.get(id);
      if (!entry || entry.camera.depth < nearPlane) return null;
      const sx = width / 2 + focalLength * entry.camera.right / entry.camera.depth;
      const sy = height / 2 - focalLength * entry.camera.up / entry.camera.depth;
      if (sx < 0 || sx > width || sy < 56 || sy > height * 0.65) return null;
      return {
        id,
        label: entry.point.name || fallbackLabel,
        clientX: bounds.left + sx,
        clientY: bounds.top + sy,
      };
    };

    // Visible solar-system and deep-sky highlights first
    for (const { point } of positioned) {
      if (point.kind !== "solar" && point.kind !== "deep") continue;
      const stop = toClientIfEligible(point.id, point.name ?? point.id);
      if (stop && !seenIds.has(stop.id)) {
        seenIds.add(stop.id);
        stops.push(stop);
      }
    }

    // Trace visible constellation chains sequentially so the beam walks along real shapes
    for (const { name, chains } of constellationLines) {
      const chainStops: SkyTourStop[] = [];
      for (const chain of chains) {
        for (const hr of chain) {
          const id = `HR ${hr}`;
          const stop = toClientIfEligible(id, name);
          if (stop && !seenIds.has(stop.id)) {
            seenIds.add(stop.id);
            chainStops.push(stop);
          }
        }
      }
      if (chainStops.length >= 3) {
        stops.push(...chainStops);
      }
    }

    setSkyTourStops(stops);
    return () => setSkyTourStops([]);
  }, [telescope, positioned, width, height, focalLength]);

  return (
    <div ref={frame} data-sky-chart={telescope ? "hero" : undefined} className="absolute inset-0 z-0 overflow-hidden">
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${width} ${height}`}
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {(showLines || showNames) && constellationLines.map(({ name, chains }) => {
          const segments = chains.flatMap((chain) => chain.slice(1).flatMap((id, index) => {
            const a = stars.get(`HR ${chain[index]}`);
            const b = stars.get(`HR ${id}`);
            const clipped = a && b ? clipSegment(a, b) : null;
            if (!clipped) return [];
            const [start, end] = clipped.map(toScreen);
            return [`M ${start.x} ${start.y} L ${end.x} ${end.y}`];
          }));
          if (!segments.length) return null;
          const visible = [...new Set(chains.flat())].flatMap((id) => {
            const star = stars.get(`HR ${id}`);
            if (!star || star.depth < nearPlane) return [];
            const screen = toScreen(star);
            return inFrame(screen) ? [screen] : [];
          });
          const sum = visible.reduce(({ x, y }, star) => ({ x: x + star.x, y: y + star.y }), { x: 0, y: 0 });
          const labelX = sum.x / visible.length;
          const labelY = sum.y / visible.length + 12;
          return (
            <g key={name}>
              {showLines && <path d={segments.join(" ")} fill="none" stroke="#8abbec" strokeOpacity=".40" />}
              {showNames && visible.length >= 2 && canShowLabel(labelX, labelY) && (
                <text x={labelX} y={labelY} textAnchor="middle"
                  className="fill-sky-200/60 text-[9px] uppercase tracking-wide">
                  {name}
                </text>
              )}
            </g>
          );
        })}
        {positioned.map(({ point, camera }) => {
          if (camera.depth < nearPlane) return null;
          const screen = toScreen(camera);
          if (!inFrame(screen)) return null;
          const highlighted = telescope && target === point.id;
          const constellationName = constellationByStarId.get(point.id);
          const displayLabel = point.name
            ? constellationName
              ? `${point.name} · ${constellationName}`
              : point.name
            : constellationName;
          const canTarget = telescope && Boolean(displayLabel) && screen.y >= 56;
          return (
            <g key={point.id} transform={`translate(${screen.x} ${screen.y})`}
              data-target-id={canTarget ? point.id : undefined}
              data-target-label={canTarget ? displayLabel : undefined}
              data-target-x={canTarget ? screen.x : undefined}
              data-target-y={canTarget ? screen.y : undefined}
              data-target-kind={canTarget ? point.kind : undefined}
              data-target-radius={canTarget ? point.radius : undefined}>
              {point.radius > 1.35 && point.kind !== "deep" && (
                <circle r={point.radius + 2} fill={point.color} opacity=".16" />
              )}
              <circle r={point.radius} opacity={point.opacity}
                fill={point.kind === "deep" ? "none" : point.color}
                stroke={point.kind === "deep" ? point.color : undefined} />
              {highlighted && (
                <>
                  <circle r={8} fill={point.color} opacity=".2" />
                  <circle r={6} fill="none" stroke="#8cddff" strokeOpacity=".9" />
                  <text data-beam-label="" x={screen.x > width / 2 ? -11 : 11} y={-9}
                    textAnchor={screen.x > width / 2 ? "end" : "start"}
                    className="fill-sky-100 stroke-[#040916] stroke-2 text-[12px] font-semibold [paint-order:stroke]">
                    {displayLabel}
                  </text>
                </>
              )}
              {!highlighted && point.kind !== "star" && point.name && canShowLabel(screen.x, screen.y) && (
                <text x={screen.x > width * .78 ? -7 : 7} y={3}
                  textAnchor={screen.x > width * .78 ? "end" : "start"}
                  className="fill-slate-300 text-[10px]">
                  {point.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div
        role="region"
        aria-label="Thane night sky. Drag in any direction or use the arrow keys. Press Home to reset."
        tabIndex={0}
        className="absolute inset-y-0 inset-x-3 touch-none select-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-sky-400 md:inset-x-0"
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const start = drag.current;
          if (start?.id !== event.pointerId) return;
          const degreesPerPixel = 1 / (focalLength * radians);
          pan((start.x - event.clientX) * degreesPerPixel, (event.clientY - start.y) * degreesPerPixel);
          drag.current = { id: start.id, x: event.clientX, y: event.clientY };
        }}
        onLostPointerCapture={() => { drag.current = null; }}
        onWheel={(event) => {
          if (event.deltaX) pan(event.deltaX * (event.deltaMode === 0 ? 0.2 : 3), 0);
        }}
        onKeyDown={(event) => {
          if (event.key === "Home") {
            event.preventDefault();
            setView(DEFAULT_SKY_VIEW);
          }
          const step = keySteps[event.key];
          if (step) {
            event.preventDefault();
            pan(...step);
          }
        }}
      />
    </div>
  );
}
