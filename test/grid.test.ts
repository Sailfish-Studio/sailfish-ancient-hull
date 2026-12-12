import {describe, expect, it} from 'vitest';
import type {Point} from '../src/format.ts';
import {Grid, grid} from '../src/grid.ts';

const points: Point[] = [
  // cell 0,0
  [0, 0],
  [1, 1],
  [9, 5],
  // cell 0,1
  [1, 11],
  [5, 15],
  // cell 1,0
  [11, 0],
  [11, 1],
  [19, 5],
  // cell 1,1
  [10, 10],
  [11, 11]
];
const g = grid(points, 10);

describe('cellPoints', () => {
  it('should return all points from cell [0,0]', () => {
    expect(g.cellPoints(0, 0)).toEqual([
      [0, 0],
      [1, 1],
      [9, 5]
    ]);
  });
  it('should return all points from cell [0,1]', () => {
    expect(g.cellPoints(0, 1)).toEqual([
      [1, 11],
      [5, 15]
    ]);
  });
  it('should return all points from cell [1,0]', () => {
    expect(g.cellPoints(1, 0)).toEqual([
      [11, 0],
      [11, 1],
      [19, 5]
    ]);
  });
  it('should return all points from cell [1,1]', () => {
    expect(g.cellPoints(1, 1)).toEqual([
      [10, 10],
      [11, 11]
    ]);
  });
  it('should return an empty array for a missing cell', () => {
    expect(g.cellPoints(9, 9)).toEqual([]);
  });
});

describe('point2CellXY', () => {
  it('should map points to their cell coordinates', () => {
    expect(g.point2CellXY([1, 1])).toEqual([0, 0]);
    expect(g.point2CellXY([1, 11])).toEqual([0, 1]);
    expect(g.point2CellXY([11, 1])).toEqual([1, 0]);
    expect(g.point2CellXY([10, 10])).toEqual([1, 1]);
    expect(g.point2CellXY([11, 11])).toEqual([1, 1]);
  });
});

describe('rangePoints', () => {
  it('should return points from cells [0,0] and [0,1]', () => {
    expect(g.rangePoints([1, 0, 6, 16])).toEqual([
      [0, 0],
      [1, 1],
      [9, 5],
      [1, 11],
      [5, 15]
    ]);
  });
  it('should return points from cells [0,0] and [1,1]', () => {
    expect(g.rangePoints([0, 0, 11, 11])).toEqual(points);
  });
});

describe('extendBbox', () => {
  it('should increase bBox to 1 cell', () => {
    expect(g.extendBbox([0, 0, 11, 11], 1)).toEqual([-10, -10, 21, 21]);
  });
  it('should increase bBox to 2 cells', () => {
    expect(g.extendBbox([0, 0, 11, 11], 2)).toEqual([-20, -20, 31, 31]);
  });
});

describe('removePoint', () => {
  it('returns the cell with the point removed', () => {
    const local = grid(
      [
        [1, 1],
        [2, 2]
      ],
      10
    );
    expect(local.removePoint([1, 1])).toEqual([[2, 2]]);
  });

  it('is constructible through the class directly', () => {
    expect(new Grid([[3, 3]], 10).cellPoints(0, 0)).toEqual([[3, 3]]);
  });
});
