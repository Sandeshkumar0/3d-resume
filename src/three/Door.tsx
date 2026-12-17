import { Canvas, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef, useMemo } from "react";
import { Group } from "three";
import gsap from "gsap";
function Entry({ done }: { done: () => void }) {
  const [villa, inside] = useTexture(["/images/house.webp", "/images/1.webp"]);
  const door = useMemo(() => {
    const t = villa.clone();
    t.repeat.set(0.065, 0.304);
    t.offset.set(0.68, 0.285);
    return t;
  }, [villa]);
  const pivot = useRef<Group>(null);
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const start = Math.min(1, (1.778 * size.height) / size.width);
    const tween = gsap.timeline({ onComplete: done });
    tween
      .fromTo(
        camera.position,
        { x: -0.4 * start, y: 0.06, z: start },
        { x: 0, y: 0, z: 0.36, duration: 1.3, ease: "power2.inOut" },
      )
      .to(pivot.current!.rotation, { y: 1.5, duration: 0.85 }, 0.85)
      .to(camera.position, { z: 0.05, duration: 1, ease: "power2.in" }, 1.25);
    return () => {
      tween.kill();
      door.dispose();
    };
  }, [camera, done, door, size]);
  return (
    <>
      <mesh position={[-0.378, 0.062, 0]}>
        <planeGeometry args={[1.778, 1]} />
        <meshBasicMaterial map={villa} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[0.12, 0.31]} />
        <meshBasicMaterial map={inside} toneMapped={false} />
      </mesh>
      <group ref={pivot} position={[0.058, 0, 0.003]}>
        <mesh position={[-0.058, 0, 0]}>
          <planeGeometry args={[0.116, 0.308]} />
          <meshBasicMaterial map={door} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}
export default function Door({ done }: { done: () => void }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: 53.13, near: 0.01, position: [0, 0, 1] }}
      fallback={<p>Entering living room…</p>}
    >
      <Entry done={done} />
    </Canvas>
  );
}
