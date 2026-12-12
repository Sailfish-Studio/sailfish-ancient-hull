/**
 * Spatial grid used by the concave hull search.
 *
 * @module @sailfish/ancient-hull.js
 */

import type {Point} from './format.ts';

/** Axis-aligned bounding box: `[left, top, right, bottom]`. */
export type BBox = [number, number, number, number];

/** Uniform grid that buckets points by cell so neighbours can be looked up quickly. */
export class Grid {
  private readonly _cells: Array<Array<Point[] | undefined> | undefined> = [];
  private readonly _cellSize: number;

  public constructor(points: readonly Point[], cellSize: number) {
    this._cellSize = cellSize;

    for (const point of points) {
      const [x, y] = this.point2CellXY(point);
      const column = (this._cells[x] ??= []);
      const cell = (column[y] ??= []);
      cell.push(point);
    }
  }

  public cellPoints(x: number, y: number): Point[] {
    const column = this._cells[x];
    if (column === undefined) {
      return [];
    }
    const cell = column[y];
    return cell === undefined ? [] : cell;
  }

  public rangePoints(bbox: BBox): Point[] {
    const [tlX, tlY] = this.point2CellXY([bbox[0], bbox[1]]);
    const [brX, brY] = this.point2CellXY([bbox[2], bbox[3]]);
    let points: Point[] = [];

    for (let x = tlX; x <= brX; x++) {
      for (let y = tlY; y <= brY; y++) {
        points = points.concat(this.cellPoints(x, y));
      }
    }

    return points;
  }

  public removePoint(point: Point): Point[] {
    const [x, y] = this.point2CellXY(point);
    const cell = this._cells[x]?.[y] ?? [];

    for (let i = 0; i < cell.length; i++) {
      const candidate = cell[i];
      if (candidate !== undefined && candidate[0] === point[0] && candidate[1] === point[1]) {
        cell.splice(i, 1);
        break;
      }
    }

    return cell;
  }

  public point2CellXY(point: Point): [number, number] {
    const x = parseInt(String(point[0] / this._cellSize), 10);
    const y = parseInt(String(point[1] / this._cellSize), 10);
    return [x, y];
  }

  public extendBbox(bbox: BBox, scaleFactor: number): BBox {
    return [
      bbox[0] - scaleFactor * this._cellSize,
      bbox[1] - scaleFactor * this._cellSize,
      bbox[2] + scaleFactor * this._cellSize,
      bbox[3] + scaleFactor * this._cellSize
    ];
  }
}

/** Build a spatial grid for `points` with the given cell size. */
export const grid = (points: readonly Point[], cellSize: number): Grid =>
  new Grid(points, cellSize);

export default grid;
