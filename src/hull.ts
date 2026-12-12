/*
 (c) 2014-2016, Andrii Heonia
 Hull.js, a JavaScript library for concave hull generation by set of points.
 https://github.com/AndriiHeonia/hull
*/

/**
 * Concave hull (alpha shape) generation.
 *
 * @module @sailfish/ancient-hull.js
 */

import convexHull from './convex.ts';
import {fromXy, toXy, type Point, type PointFormat} from './format.ts';
import grid, {type BBox, type Grid} from './grid.ts';
import intersect, {type Segment} from './intersect.ts';

const MAX_CONCAVE_ANGLE_COS = Math.cos(90 / (180 / Math.PI)); // angle = 90 deg
const MAX_SEARCH_BBOX_SIZE_PERCENT = 0.6;

const filterDuplicates = (pointset: Point[]): Point[] =>
  pointset.filter((el, idx, arr) => {
    const prevEl = arr[idx - 1];
    return idx === 0 || prevEl === undefined || !(prevEl[0] === el[0] && prevEl[1] === el[1]);
  });

const sortByX = (pointset: Point[]): Point[] =>
  pointset.sort((a, b) => (a[0] === b[0] ? a[1] - b[1] : a[0] - b[0]));

const sqLength = (a: Point, b: Point): number =>
  Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2);

const cos = (o: Point, a: Point, b: Point): number => {
  const aShifted: Point = [a[0] - o[0], a[1] - o[1]];
  const bShifted: Point = [b[0] - o[0], b[1] - o[1]];
  const sqALen = sqLength(o, a);
  const sqBLen = sqLength(o, b);
  const dot = aShifted[0] * bShifted[0] + aShifted[1] * bShifted[1];

  return dot / Math.sqrt(sqALen * sqBLen);
};

const intersectsSegment = (segment: Segment, pointset: Point[]): boolean => {
  for (let i = 0; i < pointset.length - 1; i++) {
    const seg: Segment = [pointset[i] as Point, pointset[i + 1] as Point];
    if (
      (segment[0][0] === seg[0][0] && segment[0][1] === seg[0][1]) ||
      (segment[0][0] === seg[1][0] && segment[0][1] === seg[1][1])
    ) {
      continue;
    }
    if (intersect(segment, seg)) {
      return true;
    }
  }
  return false;
};

const occupiedArea = (pointset: Point[]): [number, number] => {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (let i = pointset.length - 1; i >= 0; i--) {
    const point = pointset[i] as Point;
    if (point[0] < minX) {
      minX = point[0];
    }
    if (point[1] < minY) {
      minY = point[1];
    }
    if (point[0] > maxX) {
      maxX = point[0];
    }
    if (point[1] > maxY) {
      maxY = point[1];
    }
  }

  return [
    maxX - minX, // width
    maxY - minY // height
  ];
};

const bBoxAround = (edge: Segment): BBox => [
  Math.min(edge[0][0], edge[1][0]), // left
  Math.min(edge[0][1], edge[1][1]), // top
  Math.max(edge[0][0], edge[1][0]), // right
  Math.max(edge[0][1], edge[1][1]) // bottom
];

const midPoint = (edge: Segment, innerPoints: Point[], convex: Point[]): Point | null => {
  let point: Point | null = null;
  let angle1Cos = MAX_CONCAVE_ANGLE_COS;
  let angle2Cos = MAX_CONCAVE_ANGLE_COS;

  for (let i = 0; i < innerPoints.length; i++) {
    const candidate = innerPoints[i] as Point;
    const a1Cos = cos(edge[0], edge[1], candidate);
    const a2Cos = cos(edge[1], edge[0], candidate);

    if (
      a1Cos > angle1Cos &&
      a2Cos > angle2Cos &&
      !intersectsSegment([edge[0], candidate], convex) &&
      !intersectsSegment([edge[1], candidate], convex)
    ) {
      angle1Cos = a1Cos;
      angle2Cos = a2Cos;
      point = candidate;
    }
  }

  return point;
};

const concave = (
  convex: Point[],
  maxSqEdgeLen: number,
  maxSearchArea: [number, number],
  searchGrid: Grid,
  edgeSkipList: Record<string, boolean>
): Point[] => {
  let midPointInserted = false;

  for (let i = 0; i < convex.length - 1; i++) {
    const edge: Segment = [convex[i] as Point, convex[i + 1] as Point];
    const keyInSkipList = `${edge[0].join()},${edge[1].join()}`;

    if (sqLength(edge[0], edge[1]) < maxSqEdgeLen || edgeSkipList[keyInSkipList] === true) {
      continue;
    }

    let scaleFactor = 0;
    let bBox = bBoxAround(edge);
    let bBoxWidth = 0;
    let bBoxHeight = 0;
    let foundMidPoint: Point | null;

    do {
      bBox = searchGrid.extendBbox(bBox, scaleFactor);
      bBoxWidth = bBox[2] - bBox[0];
      bBoxHeight = bBox[3] - bBox[1];

      foundMidPoint = midPoint(edge, searchGrid.rangePoints(bBox), convex);
      scaleFactor++;
    } while (
      foundMidPoint === null &&
      (maxSearchArea[0] > bBoxWidth || maxSearchArea[1] > bBoxHeight)
    );

    if (bBoxWidth >= maxSearchArea[0] && bBoxHeight >= maxSearchArea[1]) {
      edgeSkipList[keyInSkipList] = true;
    }

    if (foundMidPoint !== null) {
      convex.splice(i + 1, 0, foundMidPoint);
      searchGrid.removePoint(foundMidPoint);
      midPointInserted = true;
    }
  }

  if (midPointInserted) {
    return concave(convex, maxSqEdgeLen, maxSearchArea, searchGrid, edgeSkipList);
  }

  return convex;
};

/**
 * Build a concave hull around `pointset`.
 *
 * @param pointset Points as `[x, y]` tuples, or as objects when `format` is given.
 * @param concavity Maximum edge length; defaults to 20.
 * @param format `[xProperty, yProperty]`, e.g. `['.lng', '.lat']`.
 * @returns The hull as a closed ring in the same format as the input.
 */
function hull(pointset: readonly Point[], concavity?: number): Point[];
function hull<T>(
  pointset: readonly T[],
  concavity: number | undefined,
  format: PointFormat
): T[];
function hull(pointset: readonly unknown[], concavity?: number, format?: PointFormat): unknown[] {
  const maxEdgeLen = concavity || 20;

  if (pointset.length < 4) {
    return pointset.slice();
  }

  const points = filterDuplicates(sortByX(toXy(pointset, format)));

  const area = occupiedArea(points);
  const maxSearchArea: [number, number] = [
    area[0] * MAX_SEARCH_BBOX_SIZE_PERCENT,
    area[1] * MAX_SEARCH_BBOX_SIZE_PERCENT
  ];

  const convex = convexHull(points);
  const innerPoints = points.filter((point) => convex.indexOf(point) < 0);

  const cellSize = Math.ceil(1 / (points.length / (area[0] * area[1])));

  const result = concave(
    convex,
    Math.pow(maxEdgeLen, 2),
    maxSearchArea,
    grid(innerPoints, cellSize),
    {}
  );

  return fromXy(result, format);
}

export default hull;
export {hull};
