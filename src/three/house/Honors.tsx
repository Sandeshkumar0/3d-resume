import { useFrame, useThree } from "@react-three/fiber";
import { useRef, useState } from "react";
import { Group, MathUtils } from "three";
import { Block, Print } from "./Desk";
import { awards } from "../../data/resume";
import { goal } from "./behavior";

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
        <Block at={[0, 0, 0.064]} d={[0.94, 1.26, 0.023]} c="#201912" />
        <Print
          at={[0, 0, 0.078]}
          w={0.9}
          h={1.21}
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
      <Block at={[0, 0.81, 0.09]} d={[0.6, 0.047, 0.18]} c="#af8248" />
      <mesh position={[0, 0.779, 0.1]}>
        <boxGeometry args={[0.55, 0.014, 0.14]} />
        <meshBasicMaterial color={hover ? "white" : "#ffe0a1"} />
      </mesh>
    </group>
  );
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
    <group ref={group} position={[-2.87, 0, goal(6)]} rotation-y={Math.PI / 2}>
      <Block at={[0, 1.7, -0.05]} d={[3.94, 3.4, 0.03]} c="#394541" />
      <Print
        at={[0, 2.86, 0.01]}
        w={3.46}
        h={0.39}
        lines={["“Small steps, taken often, change where you stand.”"]}
      />
      {awards.map((a, i) => (
        <Frame key={a.title} index={i} active={active === i} choose={choose} />
      ))}
    </group>
  );
}
