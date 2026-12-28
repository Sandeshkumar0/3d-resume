import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { Group } from "three";
import { Block, Print } from "./Desk";
import { shadow } from "./materials";

export function Porch({
  state,
  react,
  hidden,
}: {
  state: RefObject<{ reaction: string; age: number }>;
  react: (kind: string) => void;
  hidden: boolean;
}) {
  const ball = useRef<Group>(null);
  useFrame(() => {
    const { reaction, age } = state.current;
    if (!ball.current) return;
    const t = reaction === "toy" ? Math.min(age / 2, 1) : 0;
    ball.current.position.x = 0.25 + Math.sin(t * Math.PI) * 0.52;
    ball.current.position.y =
      0.104 + Math.abs(Math.sin(t * Math.PI * 4)) * 0.18 * (1 - t);
    ball.current.rotation.z = -5 * Math.sin(t * Math.PI);
  });
  return (
    <>
      <Block at={[0, 2.72, 2.11]} d={[2.15, 0.11, 0.18]} c="#482c1f" />
      <Block at={[0, 0.009, 2.61]} d={[1.72, 0.012, 0.78]} c="#573027" />
      <Print
        flat
        lines={["WELCOME"]}
        at={[0, 0.018, 2.61]}
        w={1.56}
        h={0.64}
        bg="#794425"
        ink="#efd5a6"
      />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block at={[s * 2.55, 1.7, 2.18]} d={[0.18, 3.4, 0.22]} c="#573523" />
          <group position={[s * 1.24, 2.13, 2.2]}>
            <Block at={[0, 0, -0.06]} d={[0.2, 0.48, 0.08]} c="#32221c" />
            <mesh>
              <boxGeometry args={[0.15, 0.36, 0.16]} />
              <meshBasicMaterial color="#ffe4a3" />
            </mesh>
            {[-1, 1].map((i) => (
              <Block
                key={i}
                at={[0, i * 0.2, 0.01]}
                d={[0.23, 0.05, 0.23]}
                c="#513222"
              />
            ))}
            <pointLight
              position={[0, 0.03, 0.22]}
              intensity={0.78}
              distance={2.3}
              color="#ffbb6f"
            />
          </group>
          <group position={[s * 2.1, 0, 2.73]}>
            <mesh position-y={0.26}>
              <cylinderGeometry args={[0.31, 0.23, 0.52, 24]} />
              <meshStandardMaterial color="#94523b" />
            </mesh>
            {Array.from({ length: 11 }, (_, i) => (
              <group key={i} rotation-y={i * 2.4}>
                <mesh
                  position={[0.13, 0.68 + i * 0.023, 0]}
                  rotation-z={-0.98 + i * 0.079}
                  scale={[0.08, 0.38, 0.11]}
                >
                  <sphereGeometry args={[1, 10, 8]} />
                  <meshStandardMaterial
                    color={["#405536", "#576f41", "#75914e"][i % 3]}
                  />
                </mesh>
              </group>
            ))}
          </group>
        </group>
      ))}
      {!hidden && (
        <group position={[0, 0, 3.4]}>
          {[-1.03, 0.96].map((x) => (
            <mesh key={x} position={[x, 0.005, 0]} rotation-x={-Math.PI / 2}>
              <planeGeometry args={[1.25, 1.27]} />
              <meshBasicMaterial map={shadow} transparent depthWrite={false} />
            </mesh>
          ))}
          <group
            position={[-1.03, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              react("box");
            }}
          >
            {[-1, 1].map((i) => (
              <group key={i}>
                <Block
                  at={[i * 0.364, 0.176, 0]}
                  d={[0.025, 0.352, 0.94]}
                  c="#c48b51"
                />
                <Block
                  at={[0, 0.176, i * 0.46]}
                  d={[0.75, 0.352, 0.025]}
                  c="#d4a26a"
                />
                <group position={[i * 0.46, 0.32, 0]} rotation-z={-i * 0.32}>
                  <Block at={[0, 0, 0]} d={[0.205, 0.021, 0.93]} c="#ebbf82" />
                </group>
              </group>
            ))}
            <Print
              at={[0, 0.18, 0.475]}
              lines={["GINGER"]}
              w={0.46}
              h={0.17}
              bg="#f3deae"
              ink="#693c26"
            />
          </group>
          <group
            position={[0.96, 0, 0.39]}
            onClick={(e) => {
              e.stopPropagation();
              react("feed");
            }}
          >
            <mesh position-y={0.064}>
              <cylinderGeometry args={[0.153, 0.204, 0.128, 32]} />
              <meshStandardMaterial color="#368e91" />
            </mesh>
            <mesh position-y={0.13} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.15, 0.017, 8, 32]} />
              <meshStandardMaterial color="#faecc3" />
            </mesh>
            {Array.from({ length: 18 }, (_, i) => (
              <mesh
                key={i}
                position={[
                  Math.cos(i * 2.4) * Math.sqrt(i) * 0.027,
                  0.13 + 0.012 * Math.cos(i),
                  Math.sin(i * 2.4) * Math.sqrt(i) * 0.027,
                ]}
              >
                <icosahedronGeometry args={[0.033]} />
                <meshStandardMaterial color={i % 2 ? "#854220" : "#a76a34"} />
              </mesh>
            ))}
          </group>
          <group
            ref={ball}
            position={[0.25, 0.1, 0.47]}
            onClick={(e) => {
              e.stopPropagation();
              react("toy");
            }}
          >
            <mesh>
              <sphereGeometry args={[0.1, 24, 18]} />
              <meshStandardMaterial color="#df4952" />
            </mesh>
            {[0, 0.23, 0.46].map((a) => (
              <mesh key={a} rotation={[a, 0.34, 0.13]}>
                <torusGeometry args={[0.099, 0.006, 6, 28]} />
                <meshStandardMaterial color="#ffb28b" />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </>
  );
}
