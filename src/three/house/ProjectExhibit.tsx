import { memo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Plate } from "./Plate";
import { Group, Shape } from "three";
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
} from "./Workshop";
import { Preview } from "./Environment";
import { Print } from "./Desk";
import { records } from "../../data/studio";
import { projects } from "../../data/resume";
import { exhibits, zAt } from "../../data/journey";

const profile = new Shape();
profile.moveTo(-0.46, 0.09);
profile.lineTo(-0.46, 0.205);
profile.quadraticCurveTo(-0.38, 0.29, -0.25, 0.27);
profile.lineTo(0.14, 0.26);
profile.bezierCurveTo(0.28, 0.22, 0.46, 0.25, 0.46, 0.15);
profile.lineTo(0.46, 0.09);
profile.closePath();
function vehicle(b: Put, c: string) {
  for (const s of [-1, 1]) {
    b(0.181, 0.261, s * 0.224, 0.078, 0.045, 0.065, c, "soft");
    b(-0.478, 0.176, s * 0.15, 0.023, 0.05, 0.104, "#cc3828", "light");
    b(-0.14, 0.206, s * 0.222, 0.07, 0.014, 0.012, gold, "brass");
    for (const x of [-0.29, 0.29])
      for (let j = 0; j < 5; j++)
        b(
          x,
          0.113,
          s * 0.264,
          0.012,
          0.126,
          0.006,
          cream,
          "brass",
          (j * Math.PI) / 5,
        );
  }
  b(-0.055, 0.28, 0, 0.49, 0.16, 0.38, ink, "soft");
  b(0.219, 0.292, 0, 0.036, 0.198, 0.371, "#263844", "soft", 0.74);
  b(-0.318, 0.299, 0, 0.039, 0.169, 0.36, "#202d38", "soft", -0.55);
  b(0.468, 0.114, 0, 0.025, 0.047, 0.233, ink, "soft");
  b(-0.474, 0.127, 0, 0.017, 0.049, 0.147, cream, "soft");
  for (const x of [-0.45, 0.45])
    b(x, 0.086, 0, 0.06, 0.029, 0.415, ink, "soft");
  b(-0.065, 0.365, 0, 0.41, 0.033, 0.36, c, "soft");
  for (const s of [-1, 1]) {
    b(0.47, 0.17, s * 0.13, 0.02, 0.056, 0.093, cream, "light");
    b(0.015, 0.283, s * 0.194, 0.027, 0.156, 0.018, c);
    for (const t of [-1, 1]) {
      b(
        t * 0.29,
        0.113,
        s * 0.205,
        0.218,
        0.08,
        0.218,
        ink,
        "round",
        0,
        0,
        Math.PI / 2,
      );
      b(
        t * 0.29,
        0.113,
        s * 0.25,
        0.115,
        0.02,
        0.115,
        gold,
        "round",
        0,
        0,
        Math.PI / 2,
      );
    }
  }
}
function display(b: Put, k: string, c: string) {
  b(0, 0.42, 0.8, 2.84, 0.8, 1.13, walnut, "soft");
  b(0, 0.45, 1.374, 2.64, 0.56, 0.036, dark);
  b(0, 0.84, 0.8, 2.98, 0.09, 1.23, gold, "brass");
  b(0, 0.914, 0.8, 3, 0.085, 1.25, ink, "soft");
  b(0, 0.958, 0.8, 2.86, 0.012, 1.11, c, "stone");
  b(0, 2.08, 0.13, 2.92, 1.62, 0.12, dark, "soft");
  b(0, 2.08, 0.2, 2.83, 1.53, 0.04, gold, "brass");
  b(0, 2.08, 0.23, 2.78, 1.49, 0.033, pine);
  for (const x of [-1.31, 1.31]) {
    b(x, 0.44, 1.413, 0.058, 0.68, 0.066, walnut);
    b(x, 0.45, 1.453, 0.022, 0.51, 0.012, gold, "brass");
    b(x, 0.085, 0.8, 0.13, 0.17, 1.05, dark);
  }
  for (const y of [0.166, 0.73]) b(0, y, 1.413, 2.61, 0.045, 0.044, walnut);
  for (const x of [-1.16, -0.93])
    b(x, 0.46, 1.453, 0.068, 0.068, 0.049, gold, "soft");
  b(-1.045, 0.45, 1.418, 0.016, 0.528, 0.022, walnut);
  b(0, 2.96, 0.37, 1.46, 0.08, 0.32, walnut, "soft");
  b(0, 2.914, 0.438, 1.39, 0.022, 0.12, "#ffe4ac", "light");
  if (k === "garden") {
    plant(b, -0.97, 0.97, 0.96, 0.78);
    plant(b, 1, 0.97, 0.83, 0.82);
    plant(b, 0.68, 0.97, 1.12, 0.54);
  }
  if (k === "agents") {
    for (let j = 0; j < 7; j++)
      for (let m = 0; m < 3; m++)
        b(
          (j - 3) * 0.36,
          0.98,
          0.48 + m * 0.33,
          0.34,
          0.03,
          0.31,
          (j + m) % 2 ? pine : "#638968",
        );
    for (const x of [-0.89, 0.61]) b(x, 1.11, 0.71, 0.16, 0.27, 0.32, gold);
  }
  if (k === "market") {
    b(0, 1.41, 0.73, 2.23, 0.86, 0.067, ink);
    for (let j = 0; j < 18; j++) {
      const x = (j - 8.5) * 0.116,
        y = 1.31 + 0.105 * Math.sin(j) + j * 0.011;
      b(x, y, 0.79, 0.012, 0.296, 0.01, cream, "light");
      b(
        x,
        y,
        0.804,
        0.066,
        0.12 + 0.056 * Math.cos(j),
        0.02,
        j % 3 ? "#78cfac" : "#f07865",
        "light",
      );
    }
  }
  if (k === "booking") {
    b(0.89, 1.31, 0.69, 0.66, 0.68, 0.07, cream);
    for (let j = 0; j < 20; j++)
      b(
        0.685 + (j % 5) * 0.102,
        1.12 + Math.floor(j / 5) * 0.103,
        0.74,
        0.08,
        0.08,
        0.018,
        j === 8 ? walnut : pine,
      );
  }
  if (k === "supply" || k === "research") {
    for (let j = -1; j <= 1; j++) {
      const x = j * 0.92;
      if (k === "supply") {
        b(x, 1.17, 0.74, 0.54, 0.41, 0.47, cream);
        b(x, 1.18, 0.988, 0.31, 0.35, 0.017, ink);
        for (const s of [-1, 1])
          b(
            x + s * 0.15,
            1.46,
            0.74,
            0.37,
            0.055,
            0.56,
            walnut,
            "wood",
            -s * 0.47,
          );
      } else {
        b(x, 1.02, 0.78, 0.54, 0.09, 0.67, cream);
        for (let l = 0; l < 4; l++)
          b(x, 1.071, 0.61 + l * 0.1, 0.38, 0.008, 0.02, ink);
        b(x, 1.235, 0.545, 0.55, 0.392, 0.047, ink, "soft");
        for (let a = 0; a < 5; a++)
          b(
            x - 0.18 + a * 0.088,
            1.2,
            0.58,
            0.048,
            0.07 + a * 0.049,
            0.016,
            c,
            "light",
          );
      }
    }
  }
  if (k === "car" || k === "cube")
    b(0, 1.01, 0.98, 1.15, 0.088, 0.88, dark, "round");
}
export const ProjectExhibit = memo(function ProjectExhibit({
  i,
  active,
  message,

  show,
}: {
  i: number;
  active: boolean;
  message?: string;
  selected: boolean;
  show: (i: number) => void;
}) {
  const p = projects[i - 3],
    e = exhibits[p.title] ?? {
      kind: "research",
      color: gold,
      summary: p.title,
    };
  const split =
    p.title.length > 20
      ? p.title.indexOf(" ", Math.floor(p.title.length / 2) - 4)
      : -1;
  const k = e.kind,
    c = e.color;
  const model = useRef<Group>(null),
    cursor = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime,
      m = model.current!;
    if (!active) return;
    if (k === "car" || k === "cube") m.rotation.y = t * 0.56;
    if (k === "agents")
      m.children.forEach((v, j) => {
        v.position.x = (j - 1) * 0.54 + 0.22 * Math.sin(t + j);
        v.position.z = -0.1 + 0.29 * Math.cos(t + j);
      });
    if (k === "supply") m.position.x = 0.93 * Math.sin(t * 0.7);
    if (k === "market") m.position.y = 0.13 * Math.sin(t * 1.5);
  });
  return (
    <group
      position={[-3.2, 0, zAt(i)]}
      rotation-y={Math.PI / 2}
      onClick={(ev) => {
        ev.stopPropagation();
        show(i);
      }}
    >
      <Joinery build={(b) => display(b, k, c)} />
      <Print
        at={[0, 3.19, 0.515]}
        w={2.22}
        h={0.208}
        lines={[
          "Nº 0" +
            (i - 2) +
            "    /    " +
            records[i - 3].category.toUpperCase(),
        ]}
        bg={dark}
        ink={cream}
      />
      <Print
        at={[0.26, 0.48, 1.398]}
        w={1.94}
        h={0.4}
        lines={
          split > 0
            ? [p.title.slice(0, split), p.title.slice(split + 1)]
            : [p.title]
        }
        bg={gold}
        ink="#291c12"
      />
      <group position={[0, 2.08, 0]}>
        {message ? (
          <Print
            at={[0, 0, 0.26]}
            w={2.48}
            h={1.16}
            bg="#102329"
            ink="#92edcd"
            lines={[message, ">_ guest"]}
          />
        ) : e.image !== undefined ? (
          <Preview
            src={"/exhibits/" + e.image + ".webp"}
            w={[1.47, 1.97, 1.84][e.image]}
            h={1.23}
            y={0}
            z={0.255}
          />
        ) : (
          <Plate id={i - 3} />
        )}
      </group>
      <group ref={model} position={[k === "booking" ? -0.38 : 0, 0, 0.98]}>
        {(k === "car" || k === "booking") && (
          <group position-y={k === "car" ? 1.054 : 0.97}>
            <mesh position-z={-0.204}>
              <extrudeGeometry
                args={[
                  profile,
                  {
                    depth: 0.408,
                    bevelSegments: 3,
                    bevelThickness: 0.014,
                    bevelSize: 0.013,
                  },
                ]}
              />
              <meshStandardMaterial
                color={c}
                metalness={0.35}
                roughness={0.27}
              />
            </mesh>
            <Joinery build={(b) => vehicle(b, c)} />
          </group>
        )}
        {k === "cube" && (
          <Joinery
            build={(b) => {
              for (let j = 0; j < 27; j++)
                if (j !== 26)
                  b(
                    ((j % 3) - 1) * 0.17,
                    1.14 + Math.floor(j / 9) * 0.17,
                    ((Math.floor(j / 3) % 3) - 1) * 0.17,
                    0.159,
                    0.159,
                    0.159,
                    j % 4 ? cream : c,
                    "soft",
                  );
            }}
          />
        )}
        {k === "agents" &&
          [cream, "#96dcfa", "#ff7955"].map((v) => (
            <group key={v} position-y={1.09}>
              <Joinery
                build={(b) => {
                  b(0, 0, 0, 0.082, 0.11, 0.082, v, "leaf");
                  b(0, 0.12, 0, 0.14, 0.09, 0.14, v, "soft");
                  b(0, 0.13, 0.07, 0.09, 0.035, 0.016, ink);
                }}
              />
            </group>
          ))}
        {k === "market" && (
          <Joinery
            build={(b) => b(0, 1.43, -0.15, 2.06, 0.008, 0.01, gold, "light")}
          />
        )}
        {k === "supply" && (
          <Joinery
            build={(b) => {
              b(0, 1.119, 0.256, 0.39, 0.22, 0.21, "#c38e57", "soft");
              b(0, 1.12, 0.257, 0.055, 0.23, 0.219, cream);
              b(0.283, 1.09, 0.256, 0.167, 0.167, 0.208, c, "soft");
              b(0.29, 1.131, 0.365, 0.123, 0.065, 0.01, ink);
              for (const x of [-0.129, 0.244])
                for (const z of [0.15, 0.36])
                  b(
                    x,
                    1.025,
                    z,
                    0.112,
                    0.04,
                    0.112,
                    ink,
                    "round",
                    0,
                    0,
                    Math.PI / 2,
                  );
            }}
          />
        )}
      </group>
      {k === "garden" && (
        <group position={[0, 1.25, 1.09]} rotation-x={-0.24}>
          <Joinery build={(b) => b(0, 0, 0, 0.72, 0.57, 0.05, ink, "soft")} />
          <Preview src="/exhibits/0.webp" w={0.62} h={0.52} y={0} z={0.028} />
        </group>
      )}
      {k === "booking" && (
        <Print
          at={[0.89, 1.57, 0.741]}
          w={0.61}
          h={0.128}
          lines={["Reservations"]}
        />
      )}
      <group ref={cursor}>
        <mesh position={[0, 1.55, 0.84]}>
          <boxGeometry args={[3, 2.77, 1.25]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </group>
  );
});
