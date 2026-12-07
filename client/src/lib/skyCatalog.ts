import {
  Body, Equator, Horizon, HorizonFromVector, Illumination, MakeTime, Observer,
  RotateVector, Rotation_EQJ_HOR, Spherical, VectorFromSphere,
} from "astronomy-engine";
import brightStars from "./thaneBrightStars.json";

const observer = new Observer(19.2183, 72.9781, 0);
const degreesPerRadian = 180 / Math.PI;

// J2000 positions from the SEDS Messier catalog, in decimal degrees.
const deepSky = [
  { name: "Pleiades", ra: 56.75, dec: 24.117 },
  { name: "Orion Nebula", ra: 83.85, dec: -5.45 },
  { name: "Andromeda Galaxy", ra: 10.675, dec: 41.267 },
  { name: "Beehive Cluster", ra: 130.025, dec: 19.983 },
];

const solarSystem = [
  { body: Body.Moon, color: "#f5efe3" },
  { body: Body.Mercury, color: "#ddd8d1" },
  { body: Body.Venus, color: "#fff6dd" },
  { body: Body.Mars, color: "#efb8a0" },
  { body: Body.Jupiter, color: "#f2dac1" },
  { body: Body.Saturn, color: "#ede0b5" },
];

function starColor(bv: number | null) {
  if (bv === null) return "#eaeef5";
  if (bv < 0.05) return "#d7e5ff";
  if (bv < 0.35) return "#e9efff";
  if (bv < 0.8) return "#fff4dc";
  if (bv < 1.35) return "#f6ddbb";
  return "#efc5ac";
}

export interface SkyPoint {
  id: string;
  name?: string;
  azimuth: number;
  altitude: number;
  color: string;
  radius: number;
  opacity: number;
  kind: "star" | "solar" | "deep";
}

export const wrapAzimuth = (degrees: number) => ((degrees % 360) + 360) % 360;

const starNames: Record<number, string> = {
  15: "Alpheratz", 21: "Caph", 168: "Schedar", 424: "Polaris", 936: "Algol",
  1017: "Mirfak", 1457: "Aldebaran", 1708: "Capella", 1713: "Rigel", 1790: "Bellatrix",
  1852: "Mintaka", 1903: "Alnilam", 1948: "Alnitak", 2061: "Betelgeuse", 2326: "Canopus",
  2491: "Sirius", 2890: "Castor", 2943: "Procyon", 2990: "Pollux", 3982: "Regulus",
  5054: "Mizar", 5340: "Arcturus", 5459: "Alpha Centauri", 6134: "Antares",
  7001: "Vega", 7557: "Altair", 7924: "Deneb", 8308: "Enif", 8728: "Fomalhaut",
};

export function getThaneSky(date: string, localTime = "21:00"): SkyPoint[] {
  const observation = new Date(`${date}T${localTime}:00+05:30`);
  if (!Number.isFinite(observation.getTime())) return [];
  const time = MakeTime(observation);
  const rotation = Rotation_EQJ_HOR(time, observer);
  const years = time.tt / 365.25;
  const points: SkyPoint[] = [];

  function project(ra: number, dec: number) {
    const equatorial = VectorFromSphere(new Spherical(dec, ra, 1), time);
    const horizontal = HorizonFromVector(RotateVector(rotation, equatorial), "normal");
    return { azimuth: horizontal.lon, altitude: horizontal.lat };
  }

  // NASA HEASARC BSC5P columns: HR, RA, Dec, V magnitude, B−V, RA and Dec
  // proper motion in arcseconds/year. The RA rate includes cos(declination).
  for (const [hr, ra, dec, magnitude, bv, pmRa, pmDec] of brightStars) {
    if (hr === null || ra === null || dec === null || magnitude === null) continue;
    const raOfDate = ra + ((pmRa ?? 0) * years) / (3600 * Math.cos(dec / degreesPerRadian));
    const decOfDate = dec + ((pmDec ?? 0) * years) / 3600;
    points.push({
      ...project(raOfDate, decOfDate),
      id: `HR ${hr}`,
      name: starNames[hr],
      kind: "star",
      color: starColor(bv),
      radius: Math.min(1.8, 0.65 + (4.25 - magnitude) * 0.27),
      opacity: Math.min(1, 0.44 + (4.25 - magnitude) * 0.15),
    });
  }

  for (const { body, color } of solarSystem) {
    const equatorial = Equator(body, time, observer, true, true);
    const { azimuth, altitude } = Horizon(time, observer, equatorial.ra, equatorial.dec, "normal");
    if (altitude <= 0) continue;
    const { mag } = Illumination(body, time);
    points.push({
      id: body, name: body, azimuth, altitude, color, kind: "solar",
      radius: body === Body.Moon ? 2.7 : Math.min(2.2, Math.max(1.25, 1.6 - mag * 0.13)),
      opacity: 0.95,
    });
  }

  for (const { name, ra, dec } of deepSky) {
    points.push({
      ...project(ra, dec), id: name, name, kind: "deep", color: "#bfd7ed",
      radius: 2.5, opacity: 0.7,
    });
  }

  return points.filter(({ altitude }) => altitude > 0);
}
