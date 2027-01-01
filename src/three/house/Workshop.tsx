import { useMemo, useEffect } from "react";
import { useThree } from "@react-three/fiber";
import {
  Object3D,
  Color,
  InstancedMesh,
  BoxGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { wood, fur, plaster } from "./materials";
export const walnut = "#704732",
  dark = "#39271f",
  gold = "#c9a66b",
  cream = "#f4ebdd",
  ink = "#202a29",
  pine = "#233935";
const geometries = {
  wood: new RoundedBoxGeometry(1, 1, 1, 1, 0.012),
  stone: new BoxGeometry(),
  plaster: new BoxGeometry(),
  soft: new RoundedBoxGeometry(1, 1, 1, 1, 0.09),
  leaf: new IcosahedronGeometry(1, 0),
  round: new CylinderGeometry(0.5, 0.5, 1, 32),
  light: new BoxGeometry(),
  brass: new RoundedBoxGeometry(1, 1, 1, 1, 0.018),
};
const simpleBox = new BoxGeometry();
type Shape = keyof typeof geometries;
const timber = new MeshStandardMaterial({
  map: wood,
  bumpMap: wood,
  bumpScale: 0.018,
  roughness: 0.66,
  roughnessMap: wood,
  envMapIntensity: 0.28,
});
const cloth = new MeshStandardMaterial({
  map: fur,
  bumpMap: fur,
  bumpScale: 0.004,
  roughness: 1,
});
const matte = new MeshStandardMaterial({ roughness: 0.8 });
const materials = {
  wood: timber,
  stone: cloth,
  plaster: new MeshStandardMaterial({
    map: plaster,
    bumpMap: plaster,
    bumpScale: 0.009,
    roughness: 0.94,
  }),
  soft: new MeshStandardMaterial({ roughness: 0.47 }),
  leaf: matte,
  round: matte,
  light: new MeshBasicMaterial({ toneMapped: false }),
  brass: new MeshStandardMaterial({
    roughness: 0.32,
    metalness: 0.62,
    envMapIntensity: 0.45,
  }),
};
type Part = [
  number,
  number,
  number,
  number,
  number,
  number,
  string,
  Shape?,
  number?,
  number?,
  number?,
];
export type Put = (...part: Part) => void;
// Batch static joinery by surface per bay. Each batch has its own frustum bounds.
export function Joinery({ build }: { build: (put: Put) => void }) {
  const lowResolution = useThree((state) => state.viewport.dpr < 0.9);
  const meshes = useMemo(() => {
    const bins = new Map<Shape, Part[]>();
    build((...part) => {
      const k = part[7] ?? "wood";
      if (!bins.has(k)) bins.set(k, []);
      bins.get(k)!.push(part);
    });
    const transform = new Object3D(),
      color = new Color();
    return Array.from(bins, ([k, parts]) => {
      const geometry =
        lowResolution && (k === "wood" || k === "brass")
          ? simpleBox
          : geometries[k];
      const m = new InstancedMesh(geometry, materials[k], parts.length);
      parts.forEach(([x, y, z, w, h, d, c, , rz = 0, ry = 0, rx = 0], i) => {
        transform.position.set(x, y, z);
        transform.scale.set(w, h, d);
        transform.rotation.set(rx, ry, rz);
        transform.updateMatrix();
        m.setMatrixAt(i, transform.matrix);
        m.setColorAt(i, color.set(c));
      });
      return m;
    });
  }, [build, lowResolution]);
  useEffect(() => () => meshes.forEach((m) => m.dispose()), [meshes]);
  return (
    <>
      {meshes.map((mesh, i) => (
        <primitive
          key={i}
          object={mesh}
          onUpdate={() => mesh.computeBoundingSphere()}
        />
      ))}
    </>
  );
}
export function plant(b: Put, x: number, y: number, z: number, s = 1) {
  b(x, y + 0.16 * s, z, 0.36 * s, 0.32 * s, 0.36 * s, "#b56b4d", "round");
  b(x, y + 0.31 * s, z, 0.4 * s, 0.065 * s, 0.4 * s, cream, "round");
  for (let i = 0; i < 13; i++) {
    const a = i * 2.4;
    b(
      x + Math.sin(a) * 0.17 * s,
      y + (0.48 + i * 0.019) * s,
      z + Math.cos(a) * 0.17 * s,
      0.095 * s,
      0.33 * s,
      0.085 * s,
      ["#4e7547", "#91a15c", "#32604a"][i % 3],
      "leaf",
      -0.77 * Math.sin(a),
      0,
      0.77 * Math.cos(a),
    );
  }
}
export function frame(
  b: Put,
  x: number,
  y: number,
  w: number,
  h: number,
  z = 0.12,
) {
  b(x, y, z, w + 0.19, h + 0.19, 0.12, dark);
  // The print sits behind the walnut lip and the narrow inner fillet.
  for (const side of [-1, 1]) {
    b(x + side * (w / 2 + 0.073), y, z + 0.092, 0.044, h + 0.19, 0.085, walnut);
    b(
      x,
      y + side * (h / 2 + 0.073),
      z + 0.092,
      w + 0.102,
      0.044,
      0.085,
      walnut,
    );
    b(
      x + side * (w / 2 + 0.045),
      y,
      z + 0.107,
      0.018,
      h + 0.102,
      0.026,
      gold,
      "brass",
    );
    b(
      x,
      y + side * (h / 2 + 0.045),
      z + 0.107,
      w + 0.078,
      0.018,
      0.026,
      gold,
      "brass",
    );
    b(
      x + side * w * 0.2,
      y + h / 2 + 0.28,
      0.1,
      0.032,
      0.04,
      0.2,
      gold,
      "brass",
    );
  }
  b(x, y, z + 0.065, w + 0.12, h + 0.12, 0.035, gold, "brass");
  b(x, y, z + 0.09, w + 0.075, h + 0.075, 0.026, cream, "stone");
  b(x, y + h / 2 + 0.28, z + 0.15, w * 0.68, 0.055, 0.27, gold, "brass");
  b(x, y + h / 2 + 0.246, z + 0.23, w * 0.63, 0.018, 0.07, "#ffdf97", "light");
}
export function shelves(b: Put, x: number, width = 1.12) {
  b(x, 1.55, 0.14, width, 3.1, 0.26, dark);
  for (const s of [-1, 1])
    b(x + (s * width) / 2, 1.55, 0.32, 0.08, 3.1, 0.48, walnut);
  for (let i = 0; i < 6; i++) {
    const y = 0.27 + i * 0.53;
    b(x, y, 0.36, width, 0.065, 0.49, walnut);
    for (let j = 0; j < Math.floor((width - 0.1) / 0.105); j++) {
      const h = 0.26 + 0.16 * Math.abs(Math.sin(i * 12 + j * 1.8)),
        u = x - width / 2 + 0.11 + 0.105 * j;
      b(
        u,
        y + 0.034 + h / 2,
        0.39,
        0.097,
        h,
        0.31,
        ["#35625c", "#97473a", "#c38a52", "#38506a", "#b9a77a"][
          Math.floor(Math.abs(Math.cos(i * 8 + j)) * 4.99)
        ],
        "stone",
      );
      b(u, y + 0.11, 0.55, 0.09, 0.014, 0.016, gold, "brass");
    }
  }
}
export function table(b: Put, w = 3) {
  b(0, 0.76, 0.9, w, 0.12, 1.14, walnut, "soft");
  for (const s of [-1, 1])
    for (const t of [-1, 1])
      b(s * (w / 2 - 0.15), 0.36, 0.9 + t * 0.43, 0.1, 0.72, 0.1, dark);
}
