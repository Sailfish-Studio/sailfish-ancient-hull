/**
 * Segment intersection test from hull.js.
 *
 * @module @sailfish/ancient-hull.js
 */

import type {Point} from './format.ts';

/** A closed segment between two points. */
export type Segment = readonly [Point, Point];

const ccw = (
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number
): boolean => {
  const cw = (y3 - y1) * (x2 - x1) - (y2 - y1) * (x3 - x1);
  return cw > 0 ? true : cw < 0 ? false : true; // colinear
};

/** True when the two segments intersect (touching counts as intersecting). */
const intersect = (seg1: Segment, seg2: Segment): boolean => {
  const [x1, y1] = seg1[0];
  const [x2, y2] = seg1[1];
  const [x3, y3] = seg2[0];
  const [x4, y4] = seg2[1];

  return (
    ccw(x1, y1, x3, y3, x4, y4) !== ccw(x2, y2, x3, y3, x4, y4) &&
    ccw(x1, y1, x2, y2, x3, y3) !== ccw(x1, y1, x2, y2, x4, y4)
  );
};

export default intersect;
