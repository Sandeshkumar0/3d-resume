import { Porch } from "./Porch";
import { porchPose } from "./behavior";
import { shadow } from "./materials";
import { useRouter } from "next/navigation";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sky, useTexture } from "@react-three/drei";
import { useRef, Suspense } from "react";
import { Group, MathUtils, Vector3 } from "three";
import { Block, Desk, Print } from "./Desk";
import { CatCompanion } from "./CatCompanion";
import { goal, rooms, stops } from "./behavior";
import { names } from "../../data/resume";
import { type Note } from "../../app/guestbook/ink";
import { Honors, spacing } from "./Honors";
type Props = {
  honor: number;
  choose: (index: number) => void;
  stop: number;
  hidden: boolean;
  open: boolean;
  notes: Note[];
  action: { kind: string };
  react: (kind: string) => void;
  visit: (i: number) => void;
  read: (note?: Note) => void;
  arrive: (i: number) => void;
  finished: () => void;
  start: number;
  here: number;
};
function Gallery() {
  const router = useRouter();
  const maps = useTexture(
    rooms.slice(1).map((id) => "/images/" + id + ".webp"),
  );
  return (
    <>
      <group position={[1.78, 0, goal(1)]}>
        <Block at={[0, 0.21, 0]} d={[1.59, 0.39, 1.04]} c="#254d49" />
        <Block at={[0, 0.45, 0]} d={[1.62, 0.15, 1.06]} c="#48756a" />
        <Block at={[0, 0.72, -0.56]} d={[1.64, 0.74, 0.19]} c="#295d55" />
        {[-0.75, 0.75].map((x) => (
          <Block key={x} at={[x, 0.55, 0]} d={[0.16, 0.42, 1.05]} c="#346159" />
        ))}
      </group>
      <group position={[-1.34, 0, goal(2)]}>
        {["#2c5763", "#c88546", "#8e4233", "#d2b367"].map((c, i) => (
          <Block
            key={c}
            at={[0, 0.045 + i * 0.09, 0]}
            d={[0.46 + i * 0.02, 0.085, 0.39]}
            c={c}
          />
        ))}
      </group>
      {[3, 5].map((i) => (
        <group key={i} position={[1.77, 0, goal(i)]}>
          <Block at={[0, 0.69, 0]} d={[1.7, 0.08, 1.09]} c="#90532f" />
          {[-0.74, 0.74].map((x) => (
            <Block
              key={x}
              at={[x, 0.33, 0]}
              d={[0.09, 0.66, 0.89]}
              c="#613821"
            />
          ))}
          <Block at={[0.42, 0.76, 0.16]} d={[0.67, 0.05, 0.27]} c="#1c242b" />
          <Block at={[0.4, 1.1, -0.41]} d={[0.85, 0.6, 0.07]} c="#152528" />
          <Print
            at={[0.4, 1.1, -0.37]}
            w={0.8}
            h={0.54}
            lines={i === 3 ? ["eUdyaan", "Projects"] : [">_", "Developer desk"]}
            bg="#14242b"
            ink="#7ff3cb"
          />
        </group>
      ))}
      <Sky sunPosition={[4, 1, -7]} turbidity={6} />
      <hemisphereLight intensity={1.64} groundColor="#ac7950" color="#fff4de" />
      <directionalLight position={[4, 8, 6]} intensity={2.1} color="#ffdaa1" />
      <Block at={[0, -0.14, 0]} d={[55, 0.18, 55]} c="#617353" />
      {Array.from({ length: 11 }, (_, i) => (
        <Block
          key={i}
          at={[0, -0.04, 2.5 + i]}
          d={[3, 0.08, 0.97]}
          c="#cbb597"
        />
      ))}
      <Block at={[0, -0.07, -4.8]} d={[6, 0.14, 13.6]} c="#75462d" />
      <Block at={[0, 0.003, -4.6]} d={[1.8, 0.006, 12.9]} c="#884534" />
      <Block at={[0, 1.9, -11.65]} d={[6, 3.8, 0.1]} c="#37514b" />
      <Block at={[0, 3.75, -4.3]} d={[6.6, 0.22, 15]} c="#513224" />
      <Block at={[0, 3.15, 2]} d={[6, 0.98, 0.18]} c="#cfac86" />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Block at={[s * 3, 1.85, -4.8]} d={[0.12, 3.7, 13.6]} c="#b89573" />
          <Block at={[s * 1.96, 1.37, 2]} d={[2.12, 2.74, 0.18]} c="#d2b695" />
          <Block at={[s * 0.95, 1.35, 2.1]} d={[0.1, 2.7, 0.14]} c="#583222" />
          <Block at={[s * 4.65, 1.42, 0.45]} d={[3.5, 2.84, 3]} c="#724831" />
          <Block at={[s * 4.65, 2.91, 0.4]} d={[3.9, 0.2, 3.7]} c="#41372b" />
          {[0, 1, 2].map((i) => (
            <Block
              key={i}
              at={[s * (3.76 + i * 0.83), 1.5, 1.98]}
              d={[0.74, 1.87, 0.04]}
              c="#ffcc87"
            />
          ))}
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} position={[s * (3.2 + i * 0.53), 0, 3 + i * 0.8]}>
              <mesh position-y={1}>
                <cylinderGeometry args={[0.09, 0.15, 2]} />
                <meshStandardMaterial color="#654431" />
              </mesh>
              <mesh position-y={2.4}>
                <icosahedronGeometry args={[1.15, 1]} />
                <meshStandardMaterial color={i % 2 ? "#53683c" : "#385c43"} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      <Print
        lines={[
          "SANDESH KUMAR",
          "Software Developer",
          "Building ideas into reality.",
        ]}
        at={[-1.64, 1.49, 2.11]}
        w={1.27}
        h={0.59}
      />
      {maps.map((m, i) => {
        if (i === 5) return null;
        const side = i % 2 ? -1 : 1;
        return (
          <group
            key={i}
            position={[side * 2.48, 0, goal(i + 1) - (i === 3 ? 0.03 : 0.96)]}
            rotation-y={-side * 0.96}
            onClick={() =>
              router.push("/#" + names[rooms[i + 1]].replaceAll(" ", "-"))
            }
          >
            <Block at={[0, 1.74, 0]} d={[1.51, 1.06, 0.09]} c="#523021" />
            <mesh position={[0, 1.74, 0.05]}>
              <planeGeometry args={[1.37, 0.91]} />
              <meshBasicMaterial map={m} />
            </mesh>
            <Print lines={[stops[i + 1]]} at={[0, 1.02, 0]} w={1.14} h={0.28} />
            <Block at={[0, 2.45, 0]} d={[0.91, 0.06, 0.18]} c="#ffdf91" />
          </group>
        );
      })}
      {[1, -3, -7, -10].map((z) => (
        <group key={z} position={[0, 3.45, z]}>
          <mesh>
            <sphereGeometry args={[0.14]} />
            <meshBasicMaterial color="#ffdda2" />
          </mesh>
          <pointLight intensity={6} color="#ffda99" distance={6} />
        </group>
      ))}
    </>
  );
}
function Scene(p: Props) {
  const door = useRef<Group>(null),
    handle = useRef<Group>(null),
    guide = useRef<Group>(null);
  const state = useRef({
    jump: 0,
    perch: 0,
    z: goal(p.start),
    time: 0,
    knock: p.start ? 5 : 0,
    age: 9,
    idle: 0,
    speed: 0,
    distance: 0,
    stop: p.start,
    reaction: "sit",
    action: p.action,
    stretch: false,
    arrived: -1,
    book: 0,
    aim: new Vector3(),
    target: new Vector3(0, 1, 2),
  });
  useFrame(({ camera, size }, delta) => {
    const s = state.current;
    const dt = Math.min(delta, 0.08),
      damp = (a: number, b: number, k = 5) => MathUtils.damp(a, b, k, dt);
    s.time += dt;
    s.idle += dt;
    s.age += dt;
    if (s.action !== p.action) {
      s.action = p.action;
      s.reaction = p.action.kind;
      s.age = 0;
      s.idle = 0;
    }
    if (p.stop !== s.stop) {
      s.stop = p.stop;
      s.idle = 0;
      s.arrived = -1;
    }
    if (p.stop) {
      if (!s.knock && (s.reaction === "box" || s.reaction === "feed"))
        s.age = Math.max(s.age, 2.75);
      s.knock += dt;
    }
    const pose = porchPose(s.reaction, s.age);

    const k = s.knock;
    door.current!.rotation.y =
      MathUtils.smoothstep(k, 0.7, 1.85) * 1.58 +
      (k < 0.55 ? 0.024 * Math.sin(k * 35) : 0);
    handle.current!.rotation.z =
      -0.6 * Math.sin(Math.PI * MathUtils.smoothstep(k, 0.24, 1.1));
    s.stretch = k > 0.68 && k < 1.67;
    if (k > 0.65 && k < 0.68) {
      s.reaction = "stand";
      s.age = 0;
    }
    const gap = goal(p.stop) - s.z;
    // Return to the aisle before travelling to another exhibit.
    if (!s.jump && Math.abs(gap) < 0.012 && [1, 5].includes(p.stop))
      s.perch = p.stop;
    s.jump = MathUtils.clamp(
      s.jump + (s.perch === p.stop && s.perch ? 1 : -1) * dt * 1.65,
      0,
      1,
    );
    if (!s.jump) s.perch = 0;

    const speed =
      k < 1.88 || s.jump > 0
        ? 0
        : Math.sign(gap) *
          Math.min(Math.abs(gap) * 4, Math.abs(gap) > 2 ? 2.45 : 1.18);
    s.speed = speed;
    s.z += speed * dt;
    s.distance += Math.abs(speed) * dt;
    if (speed) s.idle = Math.abs(speed) > 0.03 ? 0 : s.idle;
    if (Math.abs(gap) < 0.012 && s.arrived !== p.stop) {
      s.arrived = p.stop;
      p.arrive(p.stop);
    }
    guide.current!.position.set(
      pose.x +
        s.jump * (s.perch === 1 ? 1.68 : 1.43) -
        0.55 * MathUtils.smoothstep(-s.z, 8, 9.8),
      pose.y +
        0.019 +
        s.jump * (s.perch === 1 ? 0.525 : 0.73) +
        Math.sin(Math.PI * s.jump) * 0.69,
      s.z,
    );
    const portrait = size.width < size.height;
    const approach =
      p.start || p.stop ? 1 : MathUtils.smoothstep(s.time, 0, 4.4);
    const close = p.open && s.arrived === 8;
    s.book = close ? s.book + dt : 0;
    if (close && s.book >= 2.4 && s.book - dt < 2.4) p.finished();
    const wall = p.stop === 6 && Math.abs(gap) < 0.32;
    const focus = wall && p.honor >= 0;
    const center =
      goal(6) -
      (focus ? p.honor - 1 : 0) * spacing -
      (focus && !portrait
        ? Math.min(0.81, (0.43 * size.width) / size.height)
        : 0);
    const x = wall
      ? focus
        ? portrait
          ? 0.13
          : -0.54
        : portrait
          ? 1.56
          : 0.65
      : close
        ? -0.16
        : !p.stop
          ? -0.12 * approach
          : 0;
    const desk = p.stop === 8 && p.here === 8 && !close;
    const z = desk
      ? portrait
        ? -5.7
        : -7.8
      : wall
        ? center
        : close
          ? -10.08
          : s.z +
            (portrait
              ? Math.max(4.85, (2.56 * size.height) / size.width)
              : 3.35) +
            (1 - approach) * 6;
    const y = desk
      ? 1.91
      : wall
        ? 1.52
        : close
          ? 2.14
          : 1.36 + 0.49 * s.jump + (1 - approach) * 2.1;
    camera.position.set(
      damp(camera.position.x, x),
      damp(camera.position.y, y),
      damp(camera.position.z, z),
    );
    s.target.lerp(
      s.aim.set(
        wall ? -2.86 : x + s.jump * 1.53,
        desk
          ? 1.37
          : wall
            ? focus
              ? portrait
                ? 1.21
                : 1.56
              : 1.56
            : close
              ? 0.87
              : p.stop
                ? 0.81
                : 0.77,
        wall ? center : close ? -10.75 : s.z - 1.03,
      ),
      1 - Math.exp(-dt * 6),
    );
    camera.lookAt(s.target);
  });
  return (
    <>
      <Gallery />
      <Honors
        active={p.honor}
        choose={(index) => {
          if (p.stop === 6) p.choose(index);
          else if (p.stop) p.visit(6);
        }}
      />
      <group position={[2.94, 1.92, goal(2)]} rotation-y={-Math.PI / 2}>
        <Print
          at={[0, 0, 0]}
          lines={["Stay curious.", "Every skill starts with a question."]}
          bg="#e9d5ae"
          ink="#563821"
          w={1.53}
          h={0.73}
        />
      </group>
      <Porch
        state={state}
        hidden={p.hidden}
        react={(kind) => {
          if (!p.stop) p.react(kind);
        }}
      />
      <group
        ref={door}
        position={[-0.9, 0, 2]}
        onClick={() => {
          if (!p.stop) p.visit(1);
        }}
      >
        <Block at={[0.9, 1.33, 0]} d={[1.79, 2.66, 0.09]} c="#542e1d" />
        {[0.46, 1.34].map((x) => (
          <Block
            key={x}
            at={[x, 1.35, 0.05]}
            d={[0.74, 2.41, 0.06]}
            c="#73422a"
          />
        ))}
        <group ref={handle} position={[1.62, 1.18, 0.133]}>
          <Block at={[-0.1, 0, 0]} d={[0.25, 0.055, 0.07]} c="#f1c367" />
        </group>
      </group>
      <group ref={guide}>
        {!p.hidden && (
          <Suspense fallback={null}>
            <CatCompanion state={state} react={p.react} />
          </Suspense>
        )}
        {!p.hidden && (
          <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
            <planeGeometry args={[0.81, 1.24]} />
            <meshBasicMaterial transparent map={shadow} depthWrite={false} />
          </mesh>
        )}
      </group>
      <Desk
        nearby={p.here === 8 && !p.open}
        notes={p.notes}
        open={p.open && p.here === 8}
        read={p.read}
      />
    </>
  );
}
export default function House(p: Props) {
  return (
    <Canvas
      dpr={[1, 1.35]}
      camera={{ position: [0, 3.46, 11.91], fov: 53 }}
      fallback={<a href="/guestbook">Open accessible guestbook</a>}
    >
      <Suspense fallback={null}>
        <Scene {...p} />
      </Suspense>
    </Canvas>
  );
}
