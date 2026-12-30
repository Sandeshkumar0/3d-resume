import { MathUtils as M, Vector3 } from "three";
import { end, last, side, stations, zAt, indexAt } from "../../data/journey";

export function pose() {
  return {
    eye: new Vector3(),
    look: new Vector3(),
    cat: new Vector3(),
    turn: 0,
    perch: 0,
  };
}
export type Pose = ReturnType<typeof pose>;
// At each chapter boundary the camera faces down the aisle. Only turn
// toward the wall after clearing the previous furniture and doorway.
export function sample(p: number, portrait: boolean, out: Pose, cruise = 0) {
  const { eye, look, cat } = out;
  out.turn = out.perch = 0;
  if (p < 0.1) {
    const a = M.smoothstep(p, 0, 0.06),
      b = M.smoothstep(p, 0.052, 0.1);
    eye.set(
      0,
      M.lerp(portrait ? 1.58 : 1.43, 1.04, a) + 0.24 * b,
      M.lerp(portrait ? 9.6 : 8.2, 6, a) - 4.6 * b,
    );
    look.set(0, 1.43 - 0.73 * a + 0.17 * b, 2.35 - 4.5 * b);
    cat.set(0, 0.021, 3.4 - 0.61 * M.smoothstep(p, 0.019, 0.053) - 3.92 * b);
    return;
  }
  const i = indexAt(p),
    s = side(i),
    z = zAt(i),
    mid = stations[i];
  const lo =
    i === 1
      ? 0.1
      : i === 2
        ? 0.22
        : i === 3
          ? 0.35
          : i < last
            ? mid - 0.15 / (last - 3)
            : [0.65, 0.75, 0.84, 0.9][i - last];
  const hi =
    i === 1
      ? 0.22
      : i === 2
        ? 0.35
        : i < last
          ? mid + 0.15 / (last - 3)
          : [0.75, 0.84, 0.9, 1.01][i - last];
  const arrival = p < mid;
  const phase = arrival ? (p - lo) / (mid - lo) : (hi - p) / (hi - mid);
  const t = i === end && !arrival ? 1 : M.smoothstep(phase, 0, 0.88);
  const aisle = arrival ? z + 2.8 : z - 2.8;
  const cx =
    i === end
      ? 0
      : s * (portrait ? 1.55 : i === 1 || i === 2 || i === last ? 0.91 : 1.77);
  const cz =
    i === end ? z + (portrait ? 3.72 : 4.08) : z + (portrait ? 0.23 : 1.02);
  const height =
    i === end
      ? 1.43
      : i === 1
        ? 1.25
        : i === 2 || i === last
          ? 1.42
          : i >= 3 && i < last
            ? 1.44
            : 1.14;
  eye.set(
    cx * t,
    M.lerp(1.28, height, t),
    M.lerp(i === 1 && arrival ? 1.4 : aisle + 1, cz, t),
  );
  look.set(
    -s * (i === end ? 0 : 2.54) * t,
    M.lerp(
      0.87,
      i === end
        ? 1.06
        : i === last
          ? 1.54
          : i === 1 || i === 2
            ? 1.18
            : i >= 3 && i < last
              ? 1.19
              : 1.02,
      t,
    ),
    M.lerp(i === 1 && arrival ? -2.15 : aisle - 2.55, z, t),
  );
  const hop = i === 1 || i === 2 || i === last;
  const run = i === end ? t : M.smoothstep(phase, 0, 0.79);
  const leap = hop ? M.smoothstep(phase, 0.43, 0.8) : 0;
  const near = hop ? 1.57 * run + 0.72 * leap : 1.32 * run;
  cat.set(
    i === end ? (portrait ? -0.46 : -1.02) * t : -s * near,
    0.021 + leap * (i === 1 ? 0.595 : 0.82) + Math.sin(Math.PI * leap) * 0.56,
    M.lerp(
      i === 1 && arrival ? -1.13 : aisle - 1.55,
      z +
        (i === end
          ? 0.97
          : i === 1
            ? 0
            : i === 2 || i === last
              ? -0.99 * s
              : i === last + 2
                ? -0.62
                : portrait
                  ? 0.72
                  : i >= 3 && i < last
                    ? 1.49
                    : 1.14),
      run,
    ),
  );
  // During long jumps, travel along the aisle without looking into every bay.
  if (cruise > 0 && i !== end) {
    const line = aisle + (z - aisle) * M.smoothstep(phase, 0, 1);
    eye.lerp({ x: 0, y: 1.28, z: line + 1 }, cruise);
    look.lerp({ x: 0, y: 0.87, z: line - 2.55 }, cruise);
    cat.lerp({ x: 0, y: 0.021, z: line - 1.55 }, cruise);
  }
  out.turn = t * (1 - cruise);
  out.perch = leap;
}
