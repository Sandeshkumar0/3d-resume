import { Mesh, MeshStandardMaterial } from "three";
import { fur } from "./materials";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { useMemo, useRef } from "react";
import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
import { MathUtils, Group } from "three";
import { behavior } from "./behavior";
export function CatCompanion({
  state,
  react,
}: {
  state: React.RefObject<{
    speed: number;
    idle: number;
    stop: number;
    reaction: string;
    age: number;
    distance: number;
    stretch: boolean;
    pointing: boolean;
    facing: number;
    paused: boolean;
  }>;
  react: (action: string) => void;
}) {
  const { scene } = useGLTF("/models/ginger.glb");
  const { cat, b: bones } = useMemo(() => {
    const cat = clone(scene),
      b: Record<string, Group> = {};
    cat.traverse((o) => {
      b[o.name] = o as Group;
      if (
        o instanceof Mesh &&
        o.material instanceof MeshStandardMaterial &&
        o.material.color.r > 0.35
      ) {
        o.material = o.material.clone();
        o.material.map = fur;
        o.material.bumpMap = fur;
        o.material.bumpScale = 0.002;
      }
      o.castShadow = true;
      o.frustumCulled = false;
    });
    return { cat, b };
  }, [scene]);
  const rig = useRef(bones);
  const pivot = useRef<Group>(null);
  useFrame(({ clock }, delta) => {
    const { speed, idle, stop, reaction, age, distance, stretch } =
      state.current;
    if (state.current.paused) return;
    const b = rig.current;
    const point = state.current.pointing && age > 1.6 && Math.abs(speed) < 0.03;
    const t = clock.elapsedTime,
      mode =
        reaction === "feed" && age < 3.4
          ? "feed"
          : reaction === "box" && age < 3.4
            ? "sit"
            : reaction === "toy" && age < 2
              ? "play"
              : stretch
                ? "stretch"
                : behavior(speed, idle, stop, reaction, age);
    const sleep = mode === "sleep",
      sit = mode === "sit" || mode === "groom",
      moving = mode === "walk" || mode === "run",
      play = mode === "play",
      happy = mode === "pet";
    const damp = (x: number, y: number) =>
      MathUtils.damp(x, y, 10, Math.min(0.08, delta));
    const phase = (distance * 2 * Math.PI) / 0.61;
    const y = sleep
      ? -0.164
      : sit
        ? -0.085
        : stretch
          ? -0.065
          : play
            ? 0.05 * Math.abs(Math.sin(t * 6))
            : moving
              ? 0.012 * Math.sin(2 * phase)
              : 0;
    pivot.current!.rotation.y = damp(
      pivot.current!.rotation.y,
      state.current.facing,
    );
    b.body.position.y = damp(
      b.body.position.y,
      0.29 + (mode === "feed" ? -0.07 : y) + 0.005 * Math.sin(3 * t),
    );
    b.body.rotation.x = damp(
      b.body.rotation.x,
      mode === "feed" ? 0.48 : sit ? -0.54 : stretch ? 0.51 : 0,
    );
    b.head.rotation.x = damp(
      b.head.rotation.x,
      mode === "feed"
        ? 0.57 + Math.sin(t * 11) * 0.08
        : mode === "groom"
          ? 0.78 + 0.21 * Math.sin(t * 9)
          : sit
            ? 0.35
            : sleep
              ? 0.48
              : happy
                ? -0.55
                : point
                  ? -0.42 + 0.04 * Math.sin(t * 1.6)
                  : -0.23,
    );
    b.head.rotation.y = damp(
      b.head.rotation.y,
      point
        ? t % 9 < 1.8
          ? 1.1
          : -0.47
        : mode === "look"
          ? 0.06
          : mode === "watch"
            ? -0.63
            : moving && stop === 1 && distance < 2.8
              ? 1.25
              : 0.27 * Math.sin(1.6 * t),
    );
    b.head.rotation.z = damp(
      b.head.rotation.z,
      happy
        ? 0.29
        : point
          ? t % 9 < 1.8
            ? 1.1
            : -0.47
          : mode === "look"
            ? -0.21
            : 0,
    );
    b.jaw.rotation.x = damp(
      b.jaw.rotation.x,
      mode === "feed"
        ? 0.12 + 0.1 * Math.sin(t * 11)
        : mode === "meow" && age < 0.6
          ? 0.48
          : 0,
    );
    for (let i = 0; i < 2; i++) {
      const eye = b["eye" + i];
      eye.scale.y = damp(
        eye.scale.y,
        sleep || happy || t % 4.1 < 0.14 ? 0.035 : 1,
      );
      eye.position.x = (i ? 1 : -1) * 0.064 + 0.004 * Math.sin(2 * t);
      b["ear" + i].rotation.x =
        0.055 * Math.sin(t * 3 + i) +
        (Math.sin(t * 2 + i) > 0.94 ? 0.21 * Math.sin(34 * t) : 0);
    }
    for (let i = 0; i < 4; i++) {
      const leg = b["leg" + i],
        paw = b["paw" + i],
        rear = i >= 2;
      const a = phase + Math.PI * (i % 2) + (rear ? 2.4 : 0);
      const lift = moving ? Math.max(0, Math.cos(a)) : 0;
      leg.rotation.x = damp(
        leg.rotation.x,
        moving
          ? 0.55 * Math.sin(a)
          : sleep
            ? 1.24
            : sit && rear
              ? -0.98
              : stretch && !rear
                ? -1.05
                : (play || (point && idle % 7 < 2.4)) && i === 1
                  ? -1.2
                  : 0,
      );
      leg.position.y = damp(
        leg.position.y,
        0.31 + (sleep ? -0.17 : sit && rear ? -0.15 : lift * 0.039),
      );
      paw.rotation.x = damp(paw.rotation.x, sit && rear ? 1.52 : lift * 0.36);
    }
    for (let i = 0; i < 9; i++) {
      const joint = b["tail" + i];
      joint.rotation.x = damp(
        joint.rotation.x,
        sit ? (i === 0 ? -1.39 : 0.07) : sleep ? -0.05 : i < 5 ? 0.28 : -0.13,
      );
      joint.rotation.y =
        0.13 * Math.sin(2 * t - i * 0.32) + (sit || sleep ? 0.22 : 0);
    }
  });
  return (
    <group
      ref={pivot}
      onPointerOver={() => {
        if (state.current.age > 3.4) react("look");
      }}
      onClick={(e) => {
        e.stopPropagation();
        react("menu");
      }}
    >
      <primitive object={cat} />
    </group>
  );
}
