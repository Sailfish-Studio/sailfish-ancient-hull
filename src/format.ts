/**
 * Conversion between the public point formats supported by hull.js.
 *
 * @module @sailfish/ancient-hull.js
 */

/** A point in `[x, y]` form. */
export type Point = [number, number];

/** `[xProperty, yProperty]` descriptor used when points are objects. */
export type PointFormat = [string, string];

/** Convert any supported point input into plain `[x, y]` points. */
export const toXy = (pointset: readonly unknown[], format?: PointFormat): Point[] => {
  if (format === undefined) {
    return (pointset as readonly Point[]).slice();
  }

  const xPropertyName = format[0].slice(1);
  const yPropertyName = format[1].slice(1);
  return pointset.map((point) => {
    const object = point as Record<string, unknown>;
    return [object[xPropertyName], object[yPropertyName]] as Point;
  });
};

/** Convert plain `[x, y]` points back into the requested public format. */
export const fromXy = (pointset: readonly Point[], format?: PointFormat): unknown[] => {
  if (format === undefined) {
    return pointset.slice();
  }

  const xPropertyName = format[0].slice(1);
  const yPropertyName = format[1].slice(1);
  return pointset.map((point) => {
    const object: Record<string, number> = {};
    object[xPropertyName] = point[0];
    object[yPropertyName] = point[1];
    return object;
  });
};
