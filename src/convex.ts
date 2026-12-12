/**
 * Convex hull (monotone chain) from hull.js.
 *
 * @module @sailfish/ancient-hull.js
 */

import type {Point} from './format.ts';

const cross = (o: Point, a: Point, b: Point): number =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

const upperTangent = (pointset: Point[]): Point[] => {
  const lower: Point[] = [];
  for (let l = 0; l < pointset.length; l++) {
    const point = pointset[l] as Point;
    while (
      lower.length >= 2 &&
      cross(lower[lower.length - 2] as Point, lower[lower.length - 1] as Point, point) <= 0
    ) {
      lower.pop();
    }
    lower.push(point);
  }
  lower.pop();
  return lower;
};

const lowerTangent = (pointset: Point[]): Point[] => {
  // Note: this reverses `pointset` in place, exactly like the original hull.js.
  const reversed = pointset.reverse();
  const upper: Point[] = [];
  for (let u = 0; u < reversed.length; u++) {
    const point = reversed[u] as Point;
    while (
      upper.length >= 2 &&
      cross(upper[upper.length - 2] as Point, upper[upper.length - 1] as Point, point) <= 0
    ) {
      upper.pop();
    }
    upper.push(point);
  }
  upper.pop();
  return upper;
};

/** Compute the convex hull of an X-sorted point set. */
const convex = (pointset: Point[]): Point[] => {
  const upper = upperTangent(pointset);
  const lower = lowerTangent(pointset);
  const result = lower.concat(upper);
  result.push(pointset[0] as Point);
  return result;
};

export default convex;
