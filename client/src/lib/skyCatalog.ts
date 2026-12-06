export interface CatalogStar {
  name: string;
  /** J2000 Right Ascension in decimal hours (0..24) */
  raHours: number;
  /** J2000 Declination in decimal degrees (-90..+90) */
  decDeg: number;
  /** Visual apparent magnitude */
  mag: number;
}

export interface ConstellationDef {
  id: string;
  name: string;
  abbr: string;
  /** Reference centroid in sky coordinates so shape rotation is rigid */
  anchorRaHours: number;
  anchorDecDeg: number;
  stars: CatalogStar[];
  /** Index pairs into `stars` forming stick-figure edges */
  edges: [number, number][];
}

export interface ProjectedStar {
  name: string;
  x: number;
  y: number;
  altDeg: number;
  azDeg: number;
  mag: number;
  visible: boolean;
}

export interface ProjectedConstellation {
  id: string;
  name: string;
  abbr: string;
  stars: ProjectedStar[];
  edges: [number, number][];
  centerX: number;
  centerY: number;
  avgAltDeg: number;
  visibilityAlpha: number;
}

export interface MessierObjectInfo {
  code: string;
  name: string;
  kind: "galaxy" | "nebula" | "cluster" | "spiral";
  distanceLabel: string;
}

/** APSIT Thane Campus Coordinates */
export const APSIT_OBS_LAT_DEG = 19.2676;
export const APSIT_OBS_LON_DEG = 72.9672;
/** Default reference observation hour: 21:00 IST = 15:30 UTC */
const REF_UTC_HOUR = 15;
const REF_UTC_MINUTE = 30;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export const getTodayDateKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/** Extracts YYYY-MM-DD from an ISO string or human-readable date string */
export const parseDateKey = (raw?: string | null): string | null => {
  if (!raw) return null;
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoMatch) return isoMatch[1];

  const parsedMs = Date.parse(trimmed);
  if (Number.isNaN(parsedMs)) return null;
  const dt = new Date(parsedMs);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/**
 * Computes Local Sidereal Time in degrees (0..360) for a given YYYY-MM-DD
 * at 21:00 IST (15:30 UTC) from APSIT Thane (72.9672° E).
 */
export const getLocalSiderealDegForDate = (
  dateKey: string,
  lonDeg: number = APSIT_OBS_LON_DEG
): number => {
  const match = dateKey.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  let utcMs: number;
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    utcMs = Date.UTC(year, month - 1, day, REF_UTC_HOUR, REF_UTC_MINUTE, 0);
  } else {
    utcMs = Date.now();
  }

  const jd = utcMs / 86400000 + 2440587.5;
  const daysSinceJ2000 = jd - 2451545.0;
  const gmstHours = 18.697374558 + 24.06570982441908 * daysSinceJ2000;
  const lstDeg = (((gmstHours * 15 + lonDeg) % 360) + 360) % 360;
  return lstDeg;
};

/**
 * Returns the flagship Messier ("M") deep-sky object matching the active sky LST
 * so the -142 deg eyepiece reticle aligns authentically with the season's sky.
 */
export const getSeasonalMessierForLst = (lstDeg: number): MessierObjectInfo => {
  const lstH = (((lstDeg / 15) % 24) + 24) % 24;
  if (lstH >= 1 && lstH < 7) {
    return {
      code: "M42",
      name: "ORION NEBULA",
      kind: "nebula",
      distanceLabel: "1,344 LY",
    };
  }
  if (lstH >= 7 && lstH < 13) {
    return {
      code: "M51",
      name: "WHIRLPOOL GALAXY",
      kind: "spiral",
      distanceLabel: "23 MLY",
    };
  }
  if (lstH >= 13 && lstH < 19) {
    return {
      code: "M13",
      name: "HERCULES CLUSTER",
      kind: "cluster",
      distanceLabel: "22,200 LY",
    };
  }
  return {
    code: "M31",
    name: "ANDROMEDA GALAXY",
    kind: "galaxy",
    distanceLabel: "2.5 MLY",
  };
};

/**
 * Verified J2000 star catalog covering all four seasons over 19.27° N.
 */
export const CONSTELLATIONS: ConstellationDef[] = [
  {
    id: "cassiopeia",
    name: "Cassiopeia",
    abbr: "CAS",
    anchorRaHours: 1.0,
    anchorDecDeg: 60.0,
    stars: [
      { name: "Caph", raHours: 0.153, decDeg: 59.15, mag: 2.28 },
      { name: "Schedar", raHours: 0.675, decDeg: 56.54, mag: 2.24 },
      { name: "Gamma Cas", raHours: 0.945, decDeg: 60.72, mag: 2.15 },
      { name: "Ruchbah", raHours: 1.43, decDeg: 60.24, mag: 2.66 },
      { name: "Segin", raHours: 1.907, decDeg: 63.67, mag: 3.35 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: "pegasus",
    name: "Pegasus",
    abbr: "PEG",
    anchorRaHours: 23.4,
    anchorDecDeg: 21.5,
    stars: [
      { name: "Markab", raHours: 23.079, decDeg: 15.21, mag: 2.49 },
      { name: "Scheat", raHours: 23.063, decDeg: 28.08, mag: 2.44 },
      { name: "Alpheratz", raHours: 0.14, decDeg: 29.09, mag: 2.07 },
      { name: "Algenib", raHours: 0.22, decDeg: 15.18, mag: 2.83 },
      { name: "Enif", raHours: 21.736, decDeg: 9.88, mag: 2.38 },
      { name: "Homam", raHours: 22.691, decDeg: 10.83, mag: 3.41 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [0, 5],
      [5, 4],
    ],
  },
  {
    id: "taurus",
    name: "Taurus",
    abbr: "TAU",
    anchorRaHours: 4.8,
    anchorDecDeg: 20.0,
    stars: [
      { name: "Aldebaran", raHours: 4.599, decDeg: 16.51, mag: 0.87 },
      { name: "Theta2 Tau", raHours: 4.477, decDeg: 15.87, mag: 3.4 },
      { name: "Hyadum I", raHours: 4.33, decDeg: 15.63, mag: 3.65 },
      { name: "Delta1 Tau", raHours: 4.382, decDeg: 17.54, mag: 3.77 },
      { name: "Ain", raHours: 4.477, decDeg: 19.18, mag: 3.53 },
      { name: "Elnath", raHours: 5.438, decDeg: 28.61, mag: 1.65 },
      { name: "Zeta Tau", raHours: 5.627, decDeg: 21.14, mag: 2.97 },
    ],
    edges: [
      [6, 0],
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ],
  },
  {
    id: "orion",
    name: "Orion",
    abbr: "ORI",
    anchorRaHours: 5.58,
    anchorDecDeg: 1.2,
    stars: [
      { name: "Betelgeuse", raHours: 5.919, decDeg: 7.41, mag: 0.45 },
      { name: "Bellatrix", raHours: 5.419, decDeg: 6.35, mag: 1.64 },
      { name: "Meissa", raHours: 5.586, decDeg: 9.93, mag: 3.39 },
      { name: "Alnitak", raHours: 5.679, decDeg: -1.94, mag: 1.74 },
      { name: "Alnilam", raHours: 5.603, decDeg: -1.2, mag: 1.69 },
      { name: "Mintaka", raHours: 5.533, decDeg: -0.3, mag: 2.25 },
      { name: "Saiph", raHours: 5.796, decDeg: -9.67, mag: 2.07 },
      { name: "Rigel", raHours: 5.242, decDeg: -8.2, mag: 0.18 },
    ],
    edges: [
      [0, 2],
      [2, 1],
      [0, 1],
      [1, 5],
      [5, 4],
      [4, 3],
      [0, 3],
      [5, 7],
      [3, 6],
      [6, 7],
    ],
  },
  {
    id: "canis_major",
    name: "Canis Major",
    abbr: "CMA",
    anchorRaHours: 6.9,
    anchorDecDeg: -22.5,
    stars: [
      { name: "Sirius", raHours: 6.752, decDeg: -16.72, mag: -1.46 },
      { name: "Mirzam", raHours: 6.378, decDeg: -17.96, mag: 1.98 },
      { name: "Muliphein", raHours: 7.063, decDeg: -15.63, mag: 4.11 },
      { name: "Wezen", raHours: 7.14, decDeg: -26.39, mag: 1.83 },
      { name: "Adhara", raHours: 6.977, decDeg: -28.97, mag: 1.5 },
      { name: "Aludra", raHours: 7.402, decDeg: -29.3, mag: 2.45 },
    ],
    edges: [
      [1, 0],
      [0, 2],
      [2, 3],
      [0, 3],
      [3, 4],
      [3, 5],
    ],
  },
  {
    id: "gemini",
    name: "Gemini",
    abbr: "GEM",
    anchorRaHours: 7.05,
    anchorDecDeg: 22.8,
    stars: [
      { name: "Castor", raHours: 7.577, decDeg: 31.89, mag: 1.58 },
      { name: "Pollux", raHours: 7.755, decDeg: 28.03, mag: 1.16 },
      { name: "Mebsuta", raHours: 6.732, decDeg: 25.13, mag: 3.06 },
      { name: "Tejat", raHours: 6.383, decDeg: 22.51, mag: 2.87 },
      { name: "Wasat", raHours: 7.335, decDeg: 21.98, mag: 3.5 },
      { name: "Alhena", raHours: 6.629, decDeg: 16.4, mag: 1.93 },
      { name: "Alzirr", raHours: 6.754, decDeg: 12.9, mag: 3.35 },
    ],
    edges: [
      [0, 1],
      [0, 2],
      [2, 3],
      [1, 4],
      [4, 5],
      [4, 6],
      [2, 4],
    ],
  },
  {
    id: "leo",
    name: "Leo",
    abbr: "LEO",
    anchorRaHours: 10.8,
    anchorDecDeg: 18.0,
    stars: [
      { name: "Regulus", raHours: 10.139, decDeg: 11.97, mag: 1.36 },
      { name: "Eta Leo", raHours: 10.122, decDeg: 16.76, mag: 3.48 },
      { name: "Algieba", raHours: 10.333, decDeg: 19.84, mag: 2.01 },
      { name: "Adhafera", raHours: 10.278, decDeg: 23.42, mag: 3.44 },
      { name: "Rasalas", raHours: 9.879, decDeg: 26.01, mag: 3.88 },
      { name: "Zosma", raHours: 11.235, decDeg: 20.52, mag: 2.56 },
      { name: "Chertan", raHours: 11.237, decDeg: 15.43, mag: 3.33 },
      { name: "Denebola", raHours: 11.818, decDeg: 14.57, mag: 2.14 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 7],
      [7, 6],
      [6, 0],
      [5, 6],
    ],
  },
  {
    id: "ursa_major",
    name: "Ursa Major",
    abbr: "UMA",
    anchorRaHours: 12.3,
    anchorDecDeg: 56.0,
    stars: [
      { name: "Dubhe", raHours: 11.062, decDeg: 61.75, mag: 1.81 },
      { name: "Merak", raHours: 11.031, decDeg: 56.38, mag: 2.34 },
      { name: "Phecda", raHours: 11.897, decDeg: 53.69, mag: 2.41 },
      { name: "Megrez", raHours: 12.257, decDeg: 57.03, mag: 3.32 },
      { name: "Alioth", raHours: 12.9, decDeg: 55.96, mag: 1.76 },
      { name: "Mizar", raHours: 13.399, decDeg: 54.93, mag: 2.23 },
      { name: "Alkaid", raHours: 13.792, decDeg: 49.31, mag: 1.85 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "bootes",
    name: "Bootes",
    abbr: "BOO",
    anchorRaHours: 14.5,
    anchorDecDeg: 28.5,
    stars: [
      { name: "Arcturus", raHours: 14.261, decDeg: 19.18, mag: -0.05 },
      { name: "Muphrid", raHours: 13.911, decDeg: 18.4, mag: 2.68 },
      { name: "Izar", raHours: 14.75, decDeg: 27.07, mag: 2.35 },
      { name: "Nekkar", raHours: 15.032, decDeg: 40.39, mag: 3.49 },
      { name: "Seginus", raHours: 14.535, decDeg: 38.31, mag: 3.04 },
      { name: "Rho Boo", raHours: 14.531, decDeg: 30.37, mag: 3.57 },
    ],
    edges: [
      [1, 0],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 0],
    ],
  },
  {
    id: "scorpius",
    name: "Scorpius",
    abbr: "SCO",
    anchorRaHours: 16.7,
    anchorDecDeg: -30.0,
    stars: [
      { name: "Graffias", raHours: 16.091, decDeg: -19.81, mag: 2.56 },
      { name: "Dschubba", raHours: 16.006, decDeg: -22.62, mag: 2.29 },
      { name: "Fang", raHours: 15.981, decDeg: -26.11, mag: 2.89 },
      { name: "Antares", raHours: 16.49, decDeg: -26.43, mag: 1.06 },
      { name: "Epsilon Sco", raHours: 16.836, decDeg: -34.29, mag: 2.29 },
      { name: "Sargas", raHours: 17.622, decDeg: -42.99, mag: 1.86 },
      { name: "Shaula", raHours: 17.56, decDeg: -37.1, mag: 1.62 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "cygnus",
    name: "Cygnus",
    abbr: "CYG",
    anchorRaHours: 20.25,
    anchorDecDeg: 38.5,
    stars: [
      { name: "Deneb", raHours: 20.691, decDeg: 45.28, mag: 1.25 },
      { name: "Sadr", raHours: 20.37, decDeg: 40.26, mag: 2.23 },
      { name: "Albireo", raHours: 19.512, decDeg: 27.96, mag: 3.05 },
      { name: "Gienah", raHours: 20.77, decDeg: 33.97, mag: 2.48 },
      { name: "Fawaris", raHours: 19.75, decDeg: 45.13, mag: 2.86 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [3, 1],
      [1, 4],
    ],
  },
  {
    id: "aquila",
    name: "Aquila",
    abbr: "AQL",
    anchorRaHours: 19.65,
    anchorDecDeg: 6.5,
    stars: [
      { name: "Altair", raHours: 19.846, decDeg: 8.87, mag: 0.76 },
      { name: "Tarazed", raHours: 19.771, decDeg: 10.61, mag: 2.72 },
      { name: "Alshain", raHours: 19.922, decDeg: 6.41, mag: 3.71 },
      { name: "Delta Aql", raHours: 19.425, decDeg: 3.11, mag: 3.36 },
      { name: "Zeta Aql", raHours: 19.09, decDeg: 13.86, mag: 2.99 },
      { name: "Theta Aql", raHours: 20.188, decDeg: -0.82, mag: 3.24 },
    ],
    edges: [
      [1, 0],
      [0, 2],
      [1, 4],
      [0, 3],
      [3, 5],
      [2, 5],
    ],
  },
  {
    id: "lyra",
    name: "Lyra",
    abbr: "LYR",
    anchorRaHours: 18.78,
    anchorDecDeg: 36.2,
    stars: [
      { name: "Vega", raHours: 18.616, decDeg: 38.78, mag: 0.03 },
      { name: "Epsilon Lyr", raHours: 18.739, decDeg: 39.67, mag: 3.85 },
      { name: "Zeta Lyr", raHours: 18.746, decDeg: 37.6, mag: 4.34 },
      { name: "Sheliak", raHours: 18.835, decDeg: 33.36, mag: 3.52 },
      { name: "Sulafat", raHours: 18.982, decDeg: 32.69, mag: 3.25 },
    ],
    edges: [
      [0, 1],
      [1, 2],
      [0, 2],
      [2, 3],
      [3, 4],
      [4, 2],
    ],
  },
];

const toAltAz = (
  raHours: number,
  decDeg: number,
  lstDeg: number,
  latDeg: number
): { altDeg: number; azDeg: number } => {
  const haRad = (lstDeg - raHours * 15) * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;
  const latRad = latDeg * DEG_TO_RAD;

  const sinAlt =
    Math.sin(decRad) * Math.sin(latRad) +
    Math.cos(decRad) * Math.cos(latRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  const cosAlt = Math.cos(altRad);
  let azDeg = 0;
  if (Math.abs(cosAlt) > 1e-6) {
    const cosAz =
      (Math.sin(decRad) - Math.sin(altRad) * Math.sin(latRad)) /
      (cosAlt * Math.cos(latRad));
    const clampedCosAz = Math.max(-1, Math.min(1, cosAz));
    azDeg = Math.acos(clampedCosAz) * RAD_TO_DEG;
    if (Math.sin(haRad) > 0) {
      azDeg = 360 - azDeg;
    }
  }

  return { altDeg: altRad * RAD_TO_DEG, azDeg };
};

/**
 * Computes exact orthonormal screen basis vectors for Celestial East (+RA) and
 * Celestial North (+Dec) on the star chart dome at a constellation's anchor,
 * guaranteeing true orientation and handedness across every azimuth.
 */
const getLocalSkyBasis = (
  raHours: number,
  decDeg: number,
  lstDeg: number,
  latDeg: number
): { eastX: number; eastY: number; northX: number; northY: number } => {
  const isoPoint = (raH: number, decD: number) => {
    const { altDeg, azDeg } = toAltAz(raH, decD, lstDeg, latDeg);
    const r = Math.max(0.01, (90 - altDeg) / 76);
    const a = azDeg * DEG_TO_RAD;
    return { x: -Math.sin(a) * r, y: -Math.cos(a) * r };
  };

  const p0 = isoPoint(raHours, decDeg);
  const stepDeg = 0.5;
  const cosDec = Math.max(0.25, Math.cos(decDeg * DEG_TO_RAD));

  const pNorth = isoPoint(raHours, Math.min(89.5, decDeg + stepDeg));
  const nDx = pNorth.x - p0.x;
  const nDy = pNorth.y - p0.y;
  const nLen = Math.hypot(nDx, nDy) || 1;
  const northX = nDx / nLen;
  const northY = nDy / nLen;

  const pEast = isoPoint(raHours + stepDeg / (15 * cosDec), decDeg);
  const eRawX = pEast.x - p0.x;
  const eRawY = pEast.y - p0.y;
  // Gram-Schmidt orthogonalize East against North for pure 1:1 conformal shape
  const dot = eRawX * northX + eRawY * northY;
  const eOrthX = eRawX - dot * northX;
  const eOrthY = eRawY - dot * northY;
  const eLen = Math.hypot(eOrthX, eOrthY) || 1;
  const eastX = eOrthX / eLen;
  const eastY = eOrthY / eLen;

  return { eastX, eastY, northX, northY };
};

/**
 * Projects a de-clustered set of seasonal constellations above APSIT Thane (19.27° N)
 * using wide sky anchors paired with conformal 1:1 local tangent-plane shapes
 * rotated to each constellation's true parallactic angle.
 */
export const projectConstellationsForLst = (
  lstDeg: number,
  width: number,
  height: number,
  latDeg: number = APSIT_OBS_LAT_DEG
): ProjectedConstellation[] => {
  const isMobile = width < 640;
  const zenithX = width * 0.5;
  const zenithY = height * (isMobile ? 0.42 : 0.43);
  const rx = width * (isMobile ? 0.43 : 0.43);
  const ry = height * (isMobile ? 0.32 : 0.34);

  // Uniform 1:1 angular scale so shapes never flatten vertically
  const basePxPerDeg = isMobile
    ? Math.max(2.3, Math.min(3.3, width * 0.0068))
    : Math.max(3.2, Math.min(4.6, Math.min(width, height) * 0.0052));

  const minTopY = 86;
  const maxBotY = height * 0.77;

  const candidates: ProjectedConstellation[] = [];

  for (const c of CONSTELLATIONS) {
    const anchorSky = toAltAz(c.anchorRaHours, c.anchorDecDeg, lstDeg, latDeg);
    if (anchorSky.altDeg < 14) continue;

    // Anchor screen coordinate on the wide dome
    const normR = Math.max(0, (90 - anchorSky.altDeg) / 76);
    const azRad = anchorSky.azDeg * DEG_TO_RAD;
    const anchorX = zenithX - Math.sin(azRad) * normR * rx;
    const anchorY = zenithY - Math.cos(azRad) * normR * ry;

    // Give tiny compact constellations (like Lyra) slight legibility boost
    const angularScale = c.id === "lyra" ? basePxPerDeg * 1.65 : basePxPerDeg;

    // Exact local Celestial East (+RA) and North (+Dec) tangent basis on the star chart
    const { eastX, eastY, northX, northY } = getLocalSkyBasis(
      c.anchorRaHours,
      c.anchorDecDeg,
      lstDeg,
      latDeg
    );
    const cosDecRef = Math.max(0.25, Math.cos(c.anchorDecDeg * DEG_TO_RAD));

    const projectedStars: ProjectedStar[] = [];
    let sumX = 0;
    let sumY = 0;
    let visibleCount = 0;

    for (const st of c.stars) {
      let dRaHours = st.raHours - c.anchorRaHours;
      while (dRaHours > 12) dRaHours -= 24;
      while (dRaHours < -12) dRaHours += 24;

      // Angular offset from anchor in degrees (East = +dRa, North = +dDec)
      const offsetEastDeg = dRaHours * 15 * cosDecRef;
      const offsetNorthDeg = st.decDeg - c.anchorDecDeg;

      const localX = (offsetEastDeg * eastX + offsetNorthDeg * northX) * angularScale;
      const localY = (offsetEastDeg * eastY + offsetNorthDeg * northY) * angularScale;

      const x = anchorX + localX;
      const y = anchorY + localY;
      const stSky = toAltAz(st.raHours, st.decDeg, lstDeg, latDeg);
      const isVisible =
        stSky.altDeg >= 8 &&
        x >= 20 &&
        x <= width - 20 &&
        y >= minTopY - 12 &&
        y <= maxBotY + 12;

      if (isVisible) {
        visibleCount++;
        sumX += x;
        sumY += y;
      }

      projectedStars.push({
        name: st.name,
        x,
        y,
        altDeg: stSky.altDeg,
        azDeg: stSky.azDeg,
        mag: st.mag,
        visible: isVisible,
      });
    }

    if (visibleCount < Math.ceil(c.stars.length * 0.7)) {
      continue;
    }

    const centerX = sumX / visibleCount;
    const centerY = sumY / visibleCount;

    // Keep constellation centroids outside dense MASC centerpiece box
    const inCenterHeroBox =
      centerX > width * 0.35 &&
      centerX < width * 0.65 &&
      centerY > height * 0.34 &&
      centerY < height * 0.57;
    if (inCenterHeroBox) {
      continue;
    }

    const visibilityAlpha = Math.max(0, Math.min(1, (anchorSky.altDeg - 14) / 18));

    candidates.push({
      id: c.id,
      name: c.name,
      abbr: c.abbr,
      stars: projectedStars,
      edges: c.edges,
      centerX,
      centerY,
      avgAltDeg: anchorSky.altDeg,
      visibilityAlpha,
    });
  }

  // Sort clearest/highest constellations first, then apply anti-clustering separation filter
  candidates.sort((a, b) => b.avgAltDeg - a.avgAltDeg);

  const maxConstellations = isMobile ? 3 : 4;
  const minSep = isMobile ? Math.max(105, width * 0.26) : Math.max(140, width * 0.1);
  const featured: ProjectedConstellation[] = [];

  for (const cand of candidates) {
    const tooClose = featured.some(
      (f) => Math.hypot(f.centerX - cand.centerX, f.centerY - cand.centerY) < minSep
    );
    if (tooClose) continue;
    featured.push(cand);
    if (featured.length >= maxConstellations) break;
  }

  return featured;
};

export const getVisibleConstellationsForDate = (
  dateKey: string
): Array<{ id: string; name: string; abbr: string; avgAltDeg: number }> => {
  const lstDeg = getLocalSiderealDegForDate(dateKey);
  return projectConstellationsForLst(lstDeg, 1280, 720).map((c) => ({
    id: c.id,
    name: c.name,
    abbr: c.abbr,
    avgAltDeg: Math.round(c.avgAltDeg),
  }));
};
