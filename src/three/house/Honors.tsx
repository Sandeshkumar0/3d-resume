import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useEffect, useRef, useState } from "react";
import { CanvasTexture, SRGBColorSpace, Group, MathUtils } from "three";
import { Joinery, type Put } from "./Workshop";
import { Block, Print } from "./Desk";
import { awards } from "../../data/resume";

// Bake brass lamp washes and contact shadows once for the entire triptych.
function GalleryWall() {
  const map = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1182;
    canvas.height = 1020;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#384d43";
    ctx.fillRect(0, 0, 1182, 1020);
    for (const x of [243, 591, 939]) {
      const wash = ctx.createRadialGradient(x, 322, 5, x, 322, 292);
      wash.addColorStop(0, "#ffe9acdd");
      wash.addColorStop(0.45, "#edbc6d45");
      wash.addColorStop(1, "#ffca6500");
      ctx.fillStyle = wash;
      ctx.fillRect(x - 300, 0, 600, 640);
      ctx.save();
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 14;
      ctx.shadowColor = "#0c0805ee";
      ctx.fillStyle = "#211b13";
      ctx.fillRect(x - 154, 359, 308, 404);
      ctx.restore();
    }
    const img = ctx.getImageData(0, 0, 1182, 1020);
    for (let i = 0; i < img.data.length; i += 4) {
      const grain =
        ((Math.imul(i ^ (i >>> 7), 1597334677) >>> 24) / 255) * 10 - 5;
      for (let k = 0; k < 3; k++) img.data[i + k] += grain;
    }
    ctx.putImageData(img, 0, 0);
    const t = new CanvasTexture(canvas);
    t.colorSpace = SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position={[0, 1.7, -0.05]}>
      <boxGeometry args={[3.94, 3.4, 0.03]} />
      <meshStandardMaterial map={map} roughness={0.94} />
    </mesh>
  );
}
export const spacing = 1.16;
function Frame({
  index,
  active,
  choose,
}: {
  index: number;
  active: boolean;
  choose: (i: number) => void;
}) {
  const frame = useRef<Group>(null);
  const [hover, highlight] = useState(false);
  useFrame((_, dt) => {
    const g = frame.current!;
    g.position.z = MathUtils.damp(
      g.position.z,
      active ? 0.26 : hover ? 0.095 : 0,
      6,
      dt,
    );
    g.rotation.y = MathUtils.damp(
      g.rotation.y,
      hover && !active ? 0.09 : 0,
      6,
      dt,
    );
  });
  const title = awards[index].title.split(" · ");
  return (
    <group position={[(index - 1) * spacing, 1.53, 0]}>
      <group
        ref={frame}
        onPointerOver={(e) => {
          e.stopPropagation();
          highlight(true);
        }}
        onPointerOut={() => highlight(false)}
        onClick={(e) => {
          e.stopPropagation();
          choose(active ? -1 : index);
        }}
      >
        <Block at={[0, 0, 0]} d={[1.04, 1.36, 0.09]} c="#462819" />
        <Block at={[0, 0, 0.046]} d={[0.98, 1.3, 0.024]} c="#cfab66" />
        <Block at={[0, 0, 0.064]} d={[0.94, 1.26, 0.023]} c="#efe0be" />
        <Print
          at={[0, 0, 0.078]}
          w={0.845}
          h={1.14}
          lines={[
            "",
            "",
            title[0],
            title[1] || ["", "National round", "Street theatre"][index],
            "",
          ]}
          bg={["#263d37", "#26344b", "#6b3530"][index]}
        />
        <group position={[0, 0.315, 0.09]}>
          <mesh>
            <circleGeometry args={[0.157, 36]} />
            <meshStandardMaterial
              color="#edc67b"
              metalness={0.4}
              roughness={0.33}
            />
          </mesh>
          <mesh position-z={0.01}>
            <torusGeometry args={[0.134, 0.006, 8, 40]} />
            <meshStandardMaterial color="#815a29" />
          </mesh>
          <Print
            at={[0, 0, 0.012]}
            lines={[["YRC", "SIH", "NSS"][index]]}
            w={0.19}
            h={0.085}
            bg="#edc67b"
            ink="#543115"
          />
        </group>
        <Print
          at={[0, -0.396, 0.09]}
          w={0.65}
          h={0.113}
          lines={["Milestone   /   0" + (index + 1)]}
          bg="#edc67b"
          ink="#4a2c1a"
        />
        <mesh position-z={0.115}>
          <planeGeometry args={[0.93, 1.24]} />
          <meshStandardMaterial
            transparent
            opacity={hover ? 0.125 : 0.035}
            roughness={0.09}
            depthWrite={false}
          />
        </mesh>
      </group>

      <mesh position={[0, 0.779, 0.1]}>
        <boxGeometry args={[0.55, 0.014, 0.14]} />
        <meshBasicMaterial color={hover ? "white" : "#ffe0a1"} />
      </mesh>
    </group>
  );
}
function surround(b: Put) {
  for (const s of [-1, 1]) {
    b(s * 1.93, 1.7, 0, 0.08, 3.4, 0.11, "#4b2b1f");
    b(0, 1.7 + s * 1.645, 0, 3.8, 0.11, 0.11, "#4b2b1f");
    b(s * 1.875, 1.7, 0.01, 0.014, 3.18, 0.03, "#bf9557", "brass");
    b(0, 1.7 + s * 1.58, 0.01, 3.74, 0.014, 0.03, "#bf9557", "brass");
  }
  for (const x of [-spacing, 0, spacing]) {
    b(x, 2.34, 0.005, 0.105, 0.15, 0.085, "#9c723a", "brass");
    b(x, 2.34, 0.105, 0.68, 0.055, 0.17, "#cba365", "brass");
  }
}
export function Honors({
  active,
  choose,
}: {
  active: number;
  choose: (i: number) => void;
}) {
  const ratio = useThree((s) => s.size.width / s.size.height);
  const group = useRef<Group>(null);
  useFrame((_, dt) => {
    const g = group.current!;
    const factor = MathUtils.damp(
      g.scale.x,
      active < 0 ? Math.min(1, ratio * 1.16) : 1,
      7,
      dt,
    );
    g.scale.set(factor, factor, 1);
    g.position.y = 1.53 * (1 - factor);
  });
  return (
    <group ref={group} position={[0, 0, 0.19]}>
      <GalleryWall />
      <Joinery build={surround} />
      {awards.map((a, i) => (
        <Frame key={a.title} index={i} active={active === i} choose={choose} />
      ))}
    </group>
  );
}
