import {CITIES} from '../../data/iranMap';

export type Point = {x: number; y: number};

/** Soft southern curve Tehran → Isfahan (via Qom corridor). */
export const ROUTE = {
  p0: {x: CITIES.tehran.x, y: CITIES.tehran.y},
  p1: {x: 252, y: 215},
  p2: {x: 248, y: 265},
  p3: {x: CITIES.isfahan.x, y: CITIES.isfahan.y},
} as const;

export const cubicPoint = (
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
): Point => {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return {
    x: uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
    y: uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
  };
};

export const cubicTangent = (
  t: number,
  p0: Point,
  p1: Point,
  p2: Point,
  p3: Point,
): Point => {
  const u = 1 - t;
  return {
    x:
      3 * u * u * (p1.x - p0.x) +
      6 * u * t * (p2.x - p1.x) +
      3 * t * t * (p3.x - p2.x),
    y:
      3 * u * u * (p1.y - p0.y) +
      6 * u * t * (p2.y - p1.y) +
      3 * t * t * (p3.y - p2.y),
  };
};

export const routePathD = `M ${ROUTE.p0.x} ${ROUTE.p0.y} C ${ROUTE.p1.x} ${ROUTE.p1.y}, ${ROUTE.p2.x} ${ROUTE.p2.y}, ${ROUTE.p3.x} ${ROUTE.p3.y}`;

export const pointOnRoute = (t: number) =>
  cubicPoint(t, ROUTE.p0, ROUTE.p1, ROUTE.p2, ROUTE.p3);

export const angleOnRoute = (t: number) => {
  const tan = cubicTangent(t, ROUTE.p0, ROUTE.p1, ROUTE.p2, ROUTE.p3);
  return (Math.atan2(tan.y, tan.x) * 180) / Math.PI;
};
