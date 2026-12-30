import { wood } from "./materials";
import { email, github, linkedin, pdf } from "../../data/resume";
import { useTexture, Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, SRGBColorSpace, Group, Mesh, MathUtils } from "three";
import { useEffect, useMemo, useRef } from "react";
import { type Note, colors, Mascot } from "../../app/guestbook/ink";
type XYZ = [number, number, number];
export function Block({ at, d, c }: { at: XYZ; d: XYZ; c: string }) {
  return (
    <mesh position={at} castShadow receiveShadow>
      <boxGeometry args={d} />
      <meshStandardMaterial
        color={c}
        map={
          d[0] > 0.34 &&
          d[2] > 0.025 &&
          !["#617353", "#cbb597", "#884534", "#37514b"].includes(c)
            ? wood
            : null
        }
      />
    </mesh>
  );
}
export function Print({
  lines,
  bg = "#402319",
  ink = "#ffdf99",
  w,
  h,
  at,
  flat = false,
  hand = false,
}: {
  lines: string[];
  bg?: string;
  ink?: string;
  w: number;
  h: number;
  at: XYZ;
  flat?: boolean;
  hand?: boolean;
}) {
  const text = lines.join("\n");
  const map = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 768;
    cv.height = Math.round((768 * h) / w);
    const ctx = cv.getContext("2d")!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 768, cv.height);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.strokeRect(15, 15, 738, cv.height - 30);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ink;
    const rows = text.split("\n"),
      gap = cv.height / (rows.length + 1);
    rows.forEach((s, i) => {
      ctx.font =
        (i ? "italic " : "") +
        Math.min(gap * 0.74, s.length < 5 ? 188 : i ? 74 : 82) +
        "px Georgia";
      if (hand) ctx.font = "64px Caveat, cursive";
      ctx.fillText(s, 384, (i + 1) * gap, 690);
    });
    const t = new CanvasTexture(cv);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, [text, bg, ink, w, h, hand]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={at} rotation-x={flat ? -Math.PI / 2 : 0}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}
function Book({ open }: { open: boolean }) {
  const cover = useRef<Group>(null),
    leaf = useRef<Group>(null),
    sheet = useRef<Mesh>(null);
  useFrame((_, dt) => {
    const a = cover.current!,
      p = leaf.current!;
    a.rotation.z = MathUtils.damp(a.rotation.z, open ? Math.PI : 0, 4, dt);
    p.rotation.z = MathUtils.damp(
      p.rotation.z,
      open && a.rotation.z > 2.6 ? Math.PI : 0,
      5,
      dt,
    );
    const v = sheet.current!.geometry.attributes.position;
    if (p.rotation.z > 0.001 && p.rotation.z < Math.PI - 0.001) {
      for (let i = 0; i < v.count; i++)
        v.setZ(
          i,
          0.065 *
            Math.cos((v.getX(i) * Math.PI) / 0.52) *
            Math.sin(p.rotation.z),
        );
      v.needsUpdate = true;
    }
  });
  return (
    <group position={[-0.26, 0.824, 0]}>
      <Block at={[0.26, 0, 0]} d={[0.55, 0.035, 0.73]} c="#542516" />
      <Block at={[0.26, 0.055, 0]} d={[0.51, 0.08, 0.69]} c="#ffedca" />
      <Print
        flat
        at={[0.26, 0.097, 0]}
        w={0.49}
        h={0.67}
        lines={["Sign here", "✧"]}
        bg="#fff2da"
        ink="#743b28"
      />
      <group ref={leaf} position={[0, 0.101, 0]}>
        <mesh ref={sheet} position={[0.26, 0, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.52, 0.68, 16, 1]} />
          <meshStandardMaterial side={2} color="#fff4d9" />
        </mesh>
      </group>
      <group ref={cover} position={[0, 0.12, 0]}>
        <Block at={[0.26, 0, 0]} d={[0.55, 0.03, 0.73]} c="#552413" />
        <Print
          flat
          at={[0.26, 0.016, 0]}
          w={0.51}
          h={0.68}
          lines={["Leave Your Mark", "—  S K  —"]}
        />
      </group>
    </group>
  );
}
export function Desk({
  nearby,
  notes,
  open,
  read,
}: {
  nearby: boolean;
  notes: Note[];
  open: boolean;
  read: (n?: Note) => void;
}) {
  const portrait = useTexture("/portraits/alternative.webp");
  return (
    <group position={[0, 0, 0]}>
      <Block at={[0, 0.6, 0.51]} d={[2.39, 0.29, 0.07]} c="#48291d" />
      {[
        ["Email", "mailto:" + email],
        ["GitHub", github],
        ["LinkedIn", linkedin],
        ["Résumé", pdf],
      ].map(([name, href], j) => (
        <group
          key={name}
          position={[(j - 1.5) * 0.54, 0.602, 0.57]}
          rotation-x={-0.14}
          onClick={(e) => {
            e.stopPropagation();
            window.open(href, "_blank", "noopener,noreferrer");
          }}
        >
          <Block at={[0, 0, 0]} d={[0.505, 0.206, 0.035]} c="#b18c54" />
          <Print
            at={[0, 0, 0.02]}
            w={0.479}
            h={0.184}
            bg="#20352f"
            lines={[name]}
          />
        </group>
      ))}
      {["#415944", "#996645", "#914a36"].map((c, j) => (
        <Block
          key={c}
          at={[-0.625, 0.84 + j * 0.067, -0.27]}
          d={[0.37, 0.063, 0.34]}
          c={c}
        />
      ))}
      <Block at={[0, 0.75, 0]} d={[2.8, 0.11, 1.18]} c="#81442b" />
      {[-1, 1].flatMap((s) =>
        [-1, 1].map((t) => (
          <Block
            key={s + ":" + t}
            at={[1.24 * s, 0.36, 0.44 * t]}
            d={[0.1, 0.72, 0.1]}
            c="#543323"
          />
        )),
      )}
      <group
        onClick={(e) => {
          e.stopPropagation();
          read();
        }}
      >
        <Book open={open} />
      </group>
      <group position={[0.43, 0.827, 0]} rotation={[1.57, 0, -0.24]}>
        <mesh>
          <cylinderGeometry args={[0.019, 0.019, 0.45]} />
          <meshStandardMaterial color="#182632" />
        </mesh>
        <mesh position-y={0.25}>
          <coneGeometry args={[0.018, 0.05]} />
          <meshStandardMaterial color="gold" />
        </mesh>
      </group>
      <group position={[-1.06, 0.816, -0.22]}>
        <Block at={[0, 0.01, 0]} d={[0.33, 0.025, 0.3]} c="#b58442" />
        <Block at={[0, 0.34, 0]} d={[0.032, 0.66, 0.032]} c="#ba914c" />
        <mesh position-y={0.66}>
          <cylinderGeometry args={[0.16, 0.28, 0.34, 32]} />
          <meshStandardMaterial color="#ffe5a4" emissive="#ffab50" />
        </mesh>
        <pointLight
          position={[0, 0.5, 0.1]}
          intensity={2.3}
          distance={3}
          color="#ffca78"
        />
      </group>
      <Block at={[0.94, 0.985, -0.34]} d={[0.57, 0.345, 0.05]} c="#b68c48" />
      <mesh position={[0.94, 0.985, -0.31]}>
        <planeGeometry args={[0.52, 0.2925]} />
        <meshBasicMaterial map={portrait} />
      </mesh>
      <Block at={[1.74, 0.46, 0.39]} d={[0.58, 0.1, 0.56]} c="#81432b" />
      <Block at={[1.74, 0.64, 0.65]} d={[0.58, 1.28, 0.06]} c="#573123" />
      {[-1, 1].map((s) => (
        <Block
          key={s}
          at={[1.74 + s * 0.24, 0.22, 0.18]}
          d={[0.05, 0.44, 0.05]}
          c="#573123"
        />
      ))}
      {notes.slice(0, 6).map((n, i) => (
        <group
          key={n.id}
          position={[[0, -0.84, 0.84, -1.68, 1.68, 2.52][i], 1.74, -0.82]}
          rotation-z={0.07 * ((i % 3) - 1)}
          onClick={(e) => {
            e.stopPropagation();
            read(n);
          }}
        >
          <Block
            at={[0, 0, -0.01]}
            d={[0.734, 0.587, 0.015]}
            c={i % 3 === 1 ? "#fffdfa" : "#daac6e"}
          />
          {i % 3 === 1 && (
            <Block at={[0, 0.135, 0]} d={[0.65, 0.216, 0.01]} c="#c6dfd5" />
          )}
          {i % 3 === 2 && (
            <group position={[-0.247, 0.19, 0.01]} rotation-z={0.15}>
              <Print
                at={[0, 0, 0]}
                lines={["POST"]}
                w={0.15}
                h={0.11}
                bg="#22645d"
              />
            </group>
          )}
          <Print
            hand
            lines={[
              n.message.slice(0, 17),
              n.message.slice(17, 34),
              n.visitor_name.slice(0, 18),
            ]}
            w={0.71}
            h={0.415}
            at={[0, -0.068, 0.009]}
            bg={["#ffdf93", "#faefe3", "#c6e2dd"][i % 3]}
            ink={colors[n.ink_color]}
          />
          {nearby && n.avatar_id !== 0 && (
            <Html
              transform
              position={[0.23, 0.182, 0.022]}
              scale={0.2}
              pointerEvents="none"
              zIndexRange={[1, 0]}
            >
              <div style={{ pointerEvents: "none" }}>
                <Mascot id={n.avatar_id} />
              </div>
            </Html>
          )}
          <mesh position={[0, 0.24, 0.02]}>
            <sphereGeometry args={[0.025]} />
            <meshStandardMaterial color="#bc4434" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
