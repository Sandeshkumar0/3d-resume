import { memo, useRef, Suspense } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { Group, MathUtils } from "three";
import {
  Joinery,
  Put,
  walnut,
  dark,
  cream,
  ink,
  pine,
  gold,
  plant,
  frame,
  shelves,
  table,
} from "./Workshop";
import { shadow } from "./materials";
import { end, last, side, zAt } from "../../data/journey";
import { Print } from "./Desk";

export function Pool({ x = 0, y = 0.016, z = 1, w = 4, h = 2, light = false }) {
  return (
    <mesh position={[x, y, z]} rotation-x={light ? 0 : -Math.PI / 2}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        transparent
        alphaMap={null}
        map={light ? undefined : shadow}
        depthWrite={false}
        opacity={light ? 0.19 : 0.95}
        color="#ffca79"
      />
    </mesh>
  );
}
function Glow({ x = 0, y = 2, z = 0.16, w = 3, h = 3 }) {
  return (
    <mesh position={[x, y, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={shadow}
        transparent
        depthWrite={false}
        onBeforeCompile={(shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <map_fragment>",
            "#include <map_fragment>\n diffuseColor.rgb=vec3(1.,.57,.18);",
          );
        }}
        opacity={0.48}
      />
    </mesh>
  );
}
function garden(b: Put) {
  b(0, -0.045, 1.2, 6.4, 0.09, 1.6, walnut);
  b(0, 3.86, 1.2, 6.4, 0.16, 1.6, walnut);
  for (const s of [-1, 1])
    b(s * 3.27, 1.94, 1.2, 0.14, 3.88, 1.6, pine, "stone");
  b(0, -0.13, 5, 32, 0.2, 18, "#456143", "stone");
  for (let j = 0; j < 16; j++)
    for (let i = -1; i <= 1; i++)
      b(
        i * 1.08,
        -0.05,
        2.36 + j * 0.72,
        1.063,
        0.1,
        0.705,
        ["#ac9882", "#968675", "#bcac93"][(j + i + 3) % 3],
        "soft",
      );
  for (const s of [-1, 1]) {
    b(s * 3.96, 1.9, 1.86, 6.12, 3.8, 0.28, pine, "stone");
    for (let i = 0; i < 11; i++)
      b(s * 3.96, 0.076 + i * 0.136, 2.02, 6.1, 0.126, 0.07, walnut);
    b(s * 0.98, 1.43, 2.1, 0.17, 2.86, 0.24, dark);
    b(s * 1.87, 1.95, 2.08, 1, 1.6, 0.12, "#ffe4ac", "light");
    for (let i = -1; i <= 1; i++) {
      b(s * 1.87, 1.95 + i * 0.8, 2.18, 1.14, 0.065, 0.12, dark);
      b(s * 1.87 + i * 0.5, 1.95, 2.18, 0.064, 1.68, 0.12, dark);
    }
    for (let j = 0; j < 3; j++) {
      const x = s * (1.89 + j * 0.32),
        z = 4.7 + j * 2.1;
      b(x, 0.32, z, 0.15, 0.64, 0.15, dark);
      b(x, 0.78, z, 0.25, 0.32, 0.25, "#ffda82", "light");
      for (const t of [-1, 1])
        b(x, 0.78 + t * 0.19, z, 0.38, 0.07, 0.38, walnut);
      b(x, 1.03, z, 0.17, 0.09, 0.17, gold, "brass");
    }
    for (let j = 0; j < 7; j++) {
      const x = s * (3.45 + 0.62 * Math.sin(j * 8)),
        z = 2.55 + j * 1.46;
      b(x, 2, z, 0.54, 4, 0.54, dark, "round", s * 0.125);
      for (let i = 0; i < 16; i++)
        b(
          x + Math.sin(i * 4) * 1.2,
          3.4 + 0.74 * Math.cos(i * 2),
          z + Math.cos(i * 7),
          0.82,
          0.67,
          0.9,
          ["#587746", "#a49e47", "#385639", "#c2733a"][i % 4],
          "leaf",
          i,
        );
    }
    for (let i = 0; i < 240; i++) {
      const x = s * (1.67 + 1.83 * Math.abs(Math.sin(i * 76))),
        z = 2.6 + i * 0.035;
      b(
        x,
        0.11,
        z,
        0.11,
        0.15 + 0.13 * Math.cos(i * 6),
        0.13,
        i % 8 ? "#678346" : "#93a857",
        "leaf",
        Math.sin(i),
      );
      if (i % 5 === 0)
        b(x, 0.29, z, 0.07, 0.08, 0.07, i % 2 ? "#fcd68a" : "#d37556", "leaf");
    }
    b(s * 1.87, 4.26, 2.23, 4.45, 0.24, 2.18, dark, "wood", -s * 0.42);
    b(s * 1.82, 4.13, 3.32, 4.37, 0.09, 0.08, gold, "brass", -s * 0.42);
    for (let i = 0; i < 10; i++)
      b(
        s * (0.15 + i * 0.3),
        3.58 + (9 - i) * 0.064,
        2,
        0.3,
        0.48 + (9 - i) * 0.128,
        0.16,
        walnut,
      );
  }
  b(0, 3.24, 1.98, 2, 1.15, 0.22, pine, "stone");
  b(0, 3.5, 2.2, 7, 0.22, 0.32, dark);
}
export const Garden = memo(function Garden() {
  const leaves = useRef<Group>(null);
  useFrame(({ clock }) => {
    leaves.current!.position.x = 0.055 * Math.sin(clock.elapsedTime);
  });
  return (
    <>
      <Joinery build={garden} />
      <group ref={leaves}>
        <Joinery
          build={(b) => {
            for (let i = 0; i < 100; i++)
              b(
                Math.sin(i * 7) * 3,
                3.34 + 0.48 * Math.sin(i * 13),
                4 + Math.cos(i),
                0.115,
                0.045,
                0.19,
                i % 2 ? "#869c46" : "#52713b",
                "leaf",
                i,
              );
          }}
        />
      </group>
      <Print at={[0, 3.11, 2.15]} w={1.62} h={0.4} lines={["S  ·  K"]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Glow x={s * 1.24} y={2.13} z={2.31} w={1.6} h={1.6} />
          <Glow x={s * 1.89} y={0.78} z={4.85} w={1.38} h={1.38} />
        </group>
      ))}
    </>
  );
});
export const DoorPanel = memo(function DoorPanel() {
  return (
    <Joinery
      build={(b) => {
        b(0.9, 1.34, 0, 1.79, 2.68, 0.1, dark);
        for (let i = 0; i < 9; i++)
          b(
            0.106 + i * 0.198,
            1.34,
            0.06,
            0.19,
            2.59,
            0.055,
            i % 2 ? walnut : "#865436",
          );
        for (const y of [0.22, 1.29, 2.45]) {
          b(0.9, y, 0.114, 1.77, 0.115, 0.048, dark);
          for (const x of [0.15, 0.29, 1.51, 1.65])
            b(x, y, 0.15, 0.043, 0.044, 0.024, gold, "brass");
        }
        b(0.9, 1.91, 0.137, 0.62, 0.62, 0.09, dark, "wood", Math.PI / 4);
        b(0.9, 1.91, 0.19, 0.49, 0.49, 0.04, "#ffcb70", "light", Math.PI / 4);
        for (const a of [0, Math.PI / 2])
          b(0.9, 1.91, 0.23, 0.68, 0.038, 0.04, dark, "wood", a);
        b(1.54, 1.08, 0.17, 0.086, 0.32, 0.1, gold, "brass");
      }}
    />
  );
});
function shell(b: Put, i: number) {
  const project = i >= 3 && i < last;
  const wall = project
    ? "#21403b"
    : ([pine, "#a48b6e", "#364c58"][i] ?? (i === last ? "#725043" : "#485744"));
  b(0, 1.94, -0.09, 5.6, 3.88, 0.18, wall, "plaster");
  b(0, 1.94, 6.48, 5.6, 3.88, 0.16, "#b8a383", "plaster");
  for (const z of [0.06, 6.34]) {
    b(0, 0.4, z, 5.6, 0.8, 0.12, walnut);
    for (const y of [0.18, 0.72, 3.42, 3.6])
      b(0, y, z, 5.6, 0.034, 0.185, walnut);
    b(0, 0.875, z, 5.6, 0.014, 0.205, gold, "brass");
    for (const y of [0.1, 0.82, 3.51]) b(0, y, z, 5.6, 0.106, 0.24, dark);
    for (let j = -4; j <= 4; j++) b(j * 0.61, 0.43, z, 0.045, 0.67, 0.17, dark);
    b(-2.7, 1.9, z, 0.2, 3.8, 0.32, dark);
  }
  b(0, 3.86, 3.2, 5.6, 0.16, 6.4, "#724d36");
  for (const x of [-2.68, 0]) b(x, 3.65, 3.2, 0.18, 0.27, 6.42, dark);
  for (let j = 0; j < 20; j++)
    b(
      0,
      -0.05,
      (j + 0.5) * 0.32,
      5.594,
      0.1,
      0.317,
      ["#936445", "#996948", "#896043"][j % 3],
    );
  b(0, 0.006, 3.2, 5.6, 0.012, 1.58, "#924b3e", "stone");
  for (const s of [-1, 1])
    for (const u of [0.63, 0.71])
      b(0, 0.013, 3.2 + s * u, 5.6, 0.003, 0.018, "#dfb577");
  // Layered window view, mullions and sill
  b(
    0,
    2.13,
    6.34,
    3.72,
    2.32,
    0.04,
    i >= last ? "#ffc993" : "#cce1dd",
    "light",
  );
  for (let j = -6; j <= 6; j++)
    b(
      j * 0.265,
      1.38,
      6.27,
      0.28,
      0.4 + 0.38 * Math.abs(Math.cos(j * 7 + i)),
      0.07,
      j % 2 ? "#748a65" : "#92a771",
      "leaf",
    );
  for (let j = -3; j <= 3; j++) b(j * 0.62, 2.13, 6.15, 0.07, 2.39, 0.14, dark);
  for (let j = -1; j <= 1; j++)
    b(0, 2.13 + j * 1.16, 6.15, 3.81, 0.084, 0.14, dark);
  b(0, 0.93, 6.12, 4, 0.105, 0.44, walnut);
  plant(b, 2.22, 0, 5.7, 1.48);
  if (project) {
    for (const s of [-1, 1]) {
      b(s * 2.06, 2, 0.21, 0.62, 3.05, 0.42, dark);
      for (let j = 0; j < 4; j++)
        b(s * (1.86 + j * 0.135), 2, 0.44, 0.072, 3.05, 0.072, walnut);
      for (const y of [0.24, 0.82, 3.12, 3.31]) {
        b(s * 2.06, y, 0.26, 0.735, 0.129, 0.535, walnut);
        b(s * 2.06, y + 0.064, 0.26, 0.742, 0.016, 0.549, gold, "brass");
      }
      b(s * 1.652, 1.947, 0.071, 0.026, 2.185, 0.067, gold, "brass");
    }
    b(0, 3.23, 0.24, 3.65, 0.5, 0.48, walnut);
    b(0, 3.193, 0.494, 3.42, 0.226, 0.028, dark);
    for (const y of [3.054, 3.338])
      b(0, y, 0.5, 3.52, 0.021, 0.027, gold, "brass");
    b(0, 2.96, 0.34, 1.58, 0.035, 0.14, "#ffe2a6", "light");
  }
}
function furniture(b: Put, i: number) {
  if (i === 1 || i === last + 2) {
    const library = i !== 1,
      w = library ? 1.15 : 2.2,
      c = library ? "#a04e39" : "#39665b";
    shelves(b, -1.94);
    if (library) shelves(b, 1.94);
    b(0, 0.25, 0.87, w, 0.41, 1.02, c, "soft");
    b(0, 0.5, 0.92, w, 0.19, 1.04, library ? "#b96850" : "#548473", "soft");
    b(0, 0.83, 0.4, w, 0.86, 0.25, c, "soft");
    for (const s of [-1, 1])
      b(s * w * 0.48, 0.64, 0.9, 0.2, 0.5, 1.1, c, "soft");
    if (!library) {
      frame(b, -0.62, 2.15, 1.21, 0.68);
      frame(b, 0.84, 2.15, 1.13, 0.66);
      plant(b, 2, 0, 0.61, 1.66);
    } else {
      frame(b, 0, 2.15, 1.94, 0.83);
      for (let k = 0; k < 4; k++)
        b(
          0.95,
          0.053 + k * 0.106,
          1.32,
          0.49,
          0.1,
          0.41,
          [pine, gold, walnut, cream][k],
        );
    }
    b(-0.94, 0.38, 1.94, 0.97, 0.078, 0.65, walnut, "soft");
    for (const s of [-1, 1])
      b(-0.94 + s * 0.33, 0.18, 1.94, 0.075, 0.36, 0.52, dark);
    for (const s of [-1, 1])
      b(
        -0.94 + s * 0.14,
        0.45,
        1.94,
        0.28,
        0.045,
        0.42,
        cream,
        "stone",
        s * 0.11,
      );
    b(-1.24, 0.89, 1.8, 0.032, 0.93, 0.032, gold, "brass");
    b(-1.24, 1.32, 1.8, 0.35, 0.29, 0.35, "#ffda92", "light");
  }
  if (i === 2 || i === last) {
    table(b, 3.55);
    shelves(b, 2.27, 0.79);
    plant(b, -1.48, 0.82, 0.61, 0.74);
    b(0, 1.12, 0.64, 0.1, 0.6, 0.09, ink);
    b(0, 1.52, 0.64, 1.57, 0.91, 0.09, ink, "soft");
    b(0, 0.85, 1.15, 0.87, 0.055, 0.31, ink);
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 13; j++)
        b(
          (j - 6) * 0.064,
          0.89,
          1.05 + k * 0.066,
          0.055,
          0.03,
          0.056,
          j === 12 ? gold : cream,
          "soft",
        );
    b(0.59, 0.864, 1.14, 0.12, 0.076, 0.19, cream, "soft");
    b(-0.78, 0.934, 1.23, 0.164, 0.23, 0.164, cream, "round");
    b(-0.78, 1.05, 1.23, 0.14, 0.008, 0.14, dark, "round");
    b(-1.21, 0.846, 1.06, 0.61, 0.04, 0.44, ink);
    b(-1.21, 1.05, 0.84, 0.61, 0.4, 0.033, ink, "wood", 0, 0, -0.18);
    for (let j = 0; j < 4; j++)
      b(
        1.29,
        0.866 + j * 0.094,
        0.56,
        0.54,
        0.09,
        0.36,
        [cream, pine, walnut, gold][j],
      );
    if (i === last) for (const s of [-1, 1]) frame(b, s, 2.56, 1.45, 0.52);
  }
  if (i === last + 1) {
    b(0, 0.32, 0.45, 3.95, 0.64, 0.72, walnut);
    for (let j = -1; j <= 1; j++) {
      b(j * 1.28, 0.33, 0.831, 1.22, 0.52, 0.05, dark);
      b(j * 1.28, 0.39, 0.89, 0.19, 0.036, 0.07, gold, "brass");
    }
  }
}
function Terminal({ active, study }: { active: boolean; study: boolean }) {
  const screen = useRef<Group>(null),
    steam = useRef<Group>(null);
  useFrame(({ clock }, dt) => {
    const s = screen.current!.scale;
    s.y = MathUtils.damp(s.y, active ? 1 : 0.001, 7, dt);
    s.x = MathUtils.damp(s.x, active ? 1 : 0.01, 12, dt);
    steam.current!.position.y = 1.08 + ((clock.elapsedTime * 0.18) % 0.28);
    steam.current!.position.x = -0.78 + 0.025 * Math.sin(clock.elapsedTime * 4);
  });
  return (
    <>
      <group ref={screen} position={[0, 1.52, 0.69]} scale={[0.01, 0.01, 1]}>
        <Print
          at={[0, 0, 0]}
          w={1.49}
          h={0.82}
          bg="#102627"
          ink="#a2dec1"
          lines={
            study
              ? [
                  "Tata Steel   /   OpenCV",
                  "Image processing",
                  "Inference → expression",
                ]
              : [
                  "~/eUdyaan-Backend  ·  app.js",
                  "app.use(helmet());",
                  'app.use("/api", apiRoutes);',
                  ">  _",
                ]
          }
        />
      </group>
      <group ref={steam} position-z={1.23}>
        <mesh>
          <sphereGeometry args={[0.036, 7, 5]} />
          <meshBasicMaterial transparent opacity={0.26} depthWrite={false} />
        </mesh>
      </group>
      <mesh position={[-1.08, 1.06, 1.39]}>
        <torusGeometry args={[0.154, 0.021, 8, 24, Math.PI]} />
        <meshStandardMaterial color={ink} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[-1.08 + s * 0.15, 1.03, 1.39]}>
          <boxGeometry args={[0.073, 0.14, 0.11]} />
          <meshStandardMaterial color={ink} />
        </mesh>
      ))}
    </>
  );
}
export function Preview(props: Parameters<typeof Photograph>[0]) {
  return (
    <Suspense fallback={null}>
      <Photograph {...props} />
    </Suspense>
  );
}
function Photograph({
  src,
  w,
  h,
  x = 0,
  y,
  z,
}: {
  src: string;
  w: number;
  h: number;
  x?: number;
  y: number;
  z: number;
}) {
  const map = useTexture(src);
  return (
    <mesh position={[x, y, z]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial toneMapped={false} map={map} />
    </mesh>
  );
}
export const Bay = memo(function Bay({
  i,
  active,
  onRead,
}: {
  i: number;
  active: boolean;
  onRead: (i: number) => void;
}) {
  const curtains = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (active)
      curtains.current!.rotation.z = 0.013 * Math.sin(clock.elapsedTime);
  });
  return (
    <group
      position={[-3.2 * side(i), 0, zAt(i)]}
      rotation-y={(side(i) * Math.PI) / 2}
    >
      <Joinery build={(b) => shell(b, i)} />
      <Glow y={2.2} z={0.012} w={4.65} h={3.55} />
      <group ref={curtains} position={[0, 3.35, 6]}>
        <Joinery
          build={(b) => {
            for (const s of [-1, 1])
              for (let k = 0; k < 5; k++)
                b(
                  s * (1.64 + k * 0.088),
                  -1.19,
                  (k % 2) * 0.046,
                  0.11,
                  2.42,
                  0.08,
                  k % 2 ? "#d6bf96" : "#fff2cc",
                  "soft",
                );
          }}
        />
      </group>
      <group position={[0, 1.31, 5.94]} rotation-y={Math.PI}>
        <Joinery build={(b) => frame(b, 0, 0, 1.04, 0.585)} />
        <Preview
          src="/portraits/alternative.webp"
          w={1.04}
          h={0.585}
          y={0}
          z={0.229}
        />
      </group>
      {i !== end && <Pool />}
      <group
        onClick={(e) => {
          if (active) {
            e.stopPropagation();
            onRead(i);
          }
        }}
      >
        <Joinery build={(b) => furniture(b, i)} />
        {i === 1 && (
          <>
            <Preview
              src="/portraits/alternative.webp"
              x={-0.62}
              y={2.15}
              z={0.229}
              w={1.21}
              h={0.68}
            />
            <Print
              at={[0.84, 2.15, 0.23]}
              w={1.13}
              h={0.66}
              lines={[
                "Stay curious.",
                "Every skill starts",
                "with a question.",
              ]}
            />
          </>
        )}
        {(i === 2 || i === last) && (
          <Terminal active={active} study={i === last} />
        )}
        {i === last &&
          ["Tata Steel", "Emesys Consultancy"].map((v, j) => (
            <Print
              key={v}
              at={[j * 2 - 1, 2.56, 0.23]}
              w={1.45}
              h={0.52}
              bg={cream}
              ink={pine}
              lines={[v, j ? "AI Full Stack  ·  2026" : "AI / ML  ·  2025"]}
            />
          ))}
        {i === last + 2 && (
          <Print
            at={[0, 2.15, 0.23]}
            w={1.94}
            h={0.83}
            lines={[
              "KIIT  ·  Bhubaneswar",
              "Computer Science & Engineering",
              "2023 — 2027",
            ]}
            bg={cream}
            ink={pine}
          />
        )}
      </group>
    </group>
  );
});
