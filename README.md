# @sailfish/ancient-hull.js

Very old [hull.js](https://github.com/AndriiHeonia/hull) v0.2.10 with backported
security fixes, republished as TypeScript source for Sailfish Studio.

**Do not use this in new projects.** It only exists because Sailfish Studio needs
to keep using an old version of hull.js: newer versions have backwards-incompatible
changes, and even benign upstream bug fixes would change our output. Our use case
depends on behaving as close as possible to hull.js v0.2.10.

The library builds a concave hull (alpha shape) around a set of points, plus a
convex hull as an internal step.

## Install

```bash
bun add @sailfish/ancient-hull.js
```

## Usage

```ts
import hull from '@sailfish/ancient-hull.js';

// Points as [x, y] tuples. The second argument is the maximum edge length
// (concavity) and defaults to 20.
const points: [number, number][] = [[0, 0], [1, 1], [0, 10], [10, 10], [10, 0]];
const hullPoints = hull(points, 50);

// Points as objects, with a [xProperty, yProperty] format.
const shaped = hull(
  [{lng: -0.206, lat: 51.491}, {lng: -0.207, lat: 51.491}, {lng: -0.214, lat: 51.492}],
  0.0011,
  ['.lng', '.lat']
);
```

The exported API is identical to hull.js v0.2.10:

- `hull(pointset, concavity?, format?)` - the default (and only) function.
- Fewer than 4 input points are returned as a shallow copy of the input.
- The result is a closed ring; when a `format` is given it uses the same object
  shape as the input.

`@sailfish/ancient-hull.js` ships TypeScript source: `src/index.ts` is both the
runtime entry point and the type entry point, so consumers transpile it with
their own toolchain (Vite, Node's native type stripping, Bun) instead of
receiving a stale prebuilt bundle. There is no browser standalone build.

## Scripts

```bash
bun run typecheck   # tsc --noEmit
bun run test        # vitest run
bun run test:watch  # vitest
```

## License

BSD. Original hull.js is (c) 2014-2016 Andrii Heonia.
