import {describe, expect, it} from 'vitest';
import type {Point} from '../src/format.ts';
import intersect from '../src/intersect.ts';

const segment = (x1: number, y1: number, x2: number, y2: number): [Point, Point] => [
  [x1, y1],
  [x2, y2]
];

describe('intersect', () => {
  it('should return false for the parallel segments', () => {
    expect(intersect(segment(0, 0, 0, 10), segment(10, 0, 10, 10))).toBe(false);
  });

  it('should return false for collinear segments', () => {
    expect(intersect(segment(0, 0, 0, 10), segment(0, 11, 0, 20))).toBe(false);
  });

  it('should return false for intersecting lines but nonintersecting segments', () => {
    expect(intersect(segment(0, 0, 0, 10), segment(-10, 11, 10, 11))).toBe(false);
  });

  it('should return true for intersecting segments', () => {
    expect(intersect(segment(0, 0, 0, 10), segment(-10, 5, 10, 5))).toBe(true);
  });

  it('should return true for touching segments', () => {
    expect(intersect(segment(0, 0, 0, 10), segment(-10, 10, 10, 10))).toBe(true);
  });
});
