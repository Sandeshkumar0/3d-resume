import Finish from "./Finish";
import { Canvas, useFrame } from "@react-three/fiber";

import {
  Suspense,
  useRef,
  useMemo,
  useEffect,
  useState,
  RefObject,
} from "react";
import {
  Group,
  MathUtils as M,
  DirectionalLight,
  SpotLight,
  Color,
  Object3D,
  PerspectiveCamera,
} from "three";
import {
  chapter,
  end,
  indexAt,
  last,
  side,
  stations,
  zAt,
} from "../../data/journey";
import { type Note } from "../../app/guestbook/ink";
import { pose, sample } from "./path";
import { shadow } from "./materials";
import { CatCompanion } from "./CatCompanion";
import { Desk, Block } from "./Desk";
import { Honors, spacing } from "./Honors";
import { Porch } from "./Porch";
import { porchPose } from "./behavior";
import { Bay, DoorPanel, Garden, Pool } from "./Environment";
import { ProjectExhibit } from "./ProjectExhibit";

type Props = {
  instant: boolean;
  posters: Record<number, string>;
  progress: RefObject<number>;
  stop: number;
  arrive: (i: number) => void;
  visit: (i: number) => void;
  focus: number;
  honor: number;
  show: (i: number, h?: number) => void;
  hidden: boolean;
  lite: boolean;
  open: boolean;
  writing: boolean;
  notes: Note[];
  read: (note?: Note) => void;
  action: { kind: string };
  react: (k: string) => void;
};
const tint = [
  "#ffdaab",
  "#ffe5bf",
  "#e7f4ff",
  "#ffdfb1",
  "#ffe1c1",
  "#ffc784",
  "#ffb378",
  "#ffad78",
].map((c) => new Color(c));
const noop = () => {};
function Scene(p: Props) {
  const interior = useRef<Group>(null),
    door = useRef<Group>(null),
    guide = useRef<Group>(null),
    sun = useRef<DirectionalLight>(null),
    spot = useRef<SpotLight>(null);
  const target = useMemo(() => new Object3D(), []);
  const state = useRef({
    route: pose(),
    previous: pose(),
    age: 9,
    idle: 0,
    cruise: 0,
    speed: 0,
    distance: 0,
    stop: 0,
    reaction: "sit",
    action: p.action,
    stretch: false,
    pointing: false,
    facing: 0,
    paused: false,
    roam: 0,
    drift: 0,
    p: stations[p.stop],
    focus: 0,
    book: 0,
    frame: 0,
    total: 0,
    active: p.stop,
    first: true,
    offset: 0,
  });

  useFrame(({ camera, size, setDpr, viewport }, delta) => {
    const s = state.current,
      dt = Math.min(0.1, delta),
      portrait = size.width < size.height * 0.88;
    const cam = camera as PerspectiveCamera;
    const fov = portrait
      ? M.clamp(
          (2 * Math.atan((0.414 * size.height) / size.width) * 180) / Math.PI,
          64,
          98,
        )
      : 52 +
        9 *
          M.smoothstep(s.p, 0.34, 0.367) *
          (1 - M.smoothstep(s.p, 0.634, 0.66));
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    if (!p.lite && ++s.frame >= 40) {
      const fps = s.frame / (s.total + delta);
      if (fps < 36 && viewport.dpr > 0.67)
        setDpr(Math.max(0.65, viewport.dpr - 0.2));
      s.total = s.frame = 0;
    } else s.total += delta;

    const desired = p.focus >= 0 ? stations[p.focus] : p.progress.current;
    const gap = desired - s.p;
    s.p += M.clamp(gap * (1 - Math.exp(-dt * 14)), -dt * 0.66, dt * 0.66);
    if (p.instant || Math.abs(desired - s.p) < 0.00002) s.p = desired;
    const i = indexAt(s.p),
      z = zAt(i),
      sign = side(i);
    if (s.active !== i) {
      s.active = i;
      p.arrive(i);
    }
    const { previous, route } = s;
    previous.cat.copy(route.cat);
    s.cruise = M.damp(
      s.cruise,
      M.smoothstep(Math.abs(gap), 0.018, 0.065),
      14,
      dt,
    );
    sample(s.p, portrait, route, p.instant ? 0 : s.cruise);
    const { eye, look, cat, turn, perch } = route;
    s.focus = M.clamp(s.focus + (p.focus >= 0 ? dt : -dt) / 0.98, 0, 1);
    s.book = M.damp(s.book, p.open ? 1 : 0, 4, dt);
    const f =
      M.smoothstep(s.focus, 0.25, 1) * turn * (i >= 3 && i < last ? 0 : 1);
    s.offset = M.damp(
      s.offset,
      p.honor >= 0 ? (1 - p.honor) * spacing : 0,
      8,
      dt,
    );
    if (i > 0 && i < end) {
      eye.x = M.lerp(eye.x, sign * (portrait ? 0.62 : -0.39), f);
      eye.z = M.lerp(eye.z, z + s.offset + 0.04, f);
      look.z += f * (s.offset - (portrait ? 0 : sign * 0.68));
      look.y += f * (portrait ? -0.25 : 0.44);
    }
    if (i === end) {
      eye.z -= (portrait ? 2.56 : 2.91) * s.book;
      eye.y += 0.43 * s.book;
      look.y -= 0.45 * s.book;
    }
    camera.position.copy(eye);
    camera.lookAt(look);
    interior.current!.visible = s.p > 0.023;
    door.current!.rotation.y = 1.59 * M.smoothstep(s.p, 0.027, 0.055);
    s.paused = p.writing;
    if (!s.paused) {
      s.age += dt;
      s.idle += dt;
      if (s.action !== p.action) {
        s.action = p.action;
        s.reaction = p.action.kind;
        s.age = s.idle = 0;
      }
      // Walk a short loop on clear floor, easing back onto the route on departure.
      const roam =
        Math.abs(gap) < 0.0001 &&
        (!i || (i >= 3 && i < last)) &&
        s.age > 3.4 &&
        !p.instant &&
        !p.hidden;
      s.roam = roam ? (s.roam + dt) % 10 : 0;
      const phase = Math.min(1, s.roam / 4) * Math.PI * 2;
      const radius = i ? (portrait ? 0.13 : 0.21) : 0.68;
      s.drift = M.damp(s.drift, radius * Math.sin(phase), 10, dt);
      if (i) cat.z -= s.drift;
      else cat.x += s.drift;
      const step = s.first ? 0 : cat.distanceTo(previous.cat);
      s.first = false;
      s.speed = p.instant
        ? 0
        : (step / Math.max(dt, 0.001)) * (gap >= 0 ? -1 : 1);
      s.distance += step;
      if (step > 0.001) s.idle = 0;
      s.stop = [0, 1, 5, 3, 4, 6, 2, 8][chapter(i)];
      s.pointing = i >= 3 && i < last && turn > 0.92;
      s.stretch = s.p > 0.025 && s.p < 0.033;
      const toward =
        step > 0.001
          ? Math.atan2(cat.x - previous.cat.x, cat.z - previous.cat.z)
          : s.pointing
            ? -1.96
            : turn > 0.82 && i < end
              ? sign * 1.21
              : 0;
      s.facing +=
        Math.atan2(Math.sin(toward - s.facing), Math.cos(toward - s.facing)) *
        (1 - Math.exp(-dt * 9));
    }
    const a = porchPose(s.reaction, s.age);
    guide.current!.position.copy(cat);
    if (s.p < 0.02) {
      guide.current!.position.x += a.x;
      guide.current!.position.y += a.y;
    }
    guide.current!.scale.setScalar(1 - 0.07 * Math.sin(perch * Math.PI));
    sun.current!.color.lerp(tint[chapter(i)], 1 - Math.exp(-dt * 3));
    sun.current!.intensity = 2.18 - 0.8 * s.focus;
    spot.current!.position.set(i ? -sign * 0.98 : 0, 3.34, z + 0.45);
    target.position.set(i ? -sign * 2.76 : 0, 1.22, z);
    spot.current!.intensity = M.damp(
      spot.current!.intensity,
      i === end ? 0 : i ? turn * (10 + 6 * s.focus) : 6,
      6,
      dt,
    );
  }, -1);
  return (
    <>
      <color attach="background" args={["#ffd29d"]} />
      <fog attach="fog" args={["#c6ac90", 5, 19]} />
      <hemisphereLight intensity={1.68} groundColor="#bda290" color="#fff9ef" />
      <directionalLight ref={sun} position={[4, 7, 4]} intensity={2} />
      <primitive object={target} />
      <spotLight
        ref={spot}
        target={target}
        angle={0.84}
        penumbra={1}
        distance={6}
        color="#ffe0ac"
      />
      <group visible={p.stop < 2}>
        <Garden />
        <Porch state={state} hidden={p.hidden} react={p.react} />
        <group ref={door} position={[-0.9, 0, 2]} onClick={() => p.visit(1)}>
          <DoorPanel />
        </group>
      </group>
      <group ref={interior}>
        {stations.map(
          (_, i) =>
            i > 0 &&
            Math.abs(p.stop - i) <= (p.lite ? 2 : 3) && (
              <group key={i}>
                <Bay
                  i={i}
                  active={p.stop === i}
                  onRead={i < 3 || i === last || i === last + 2 ? p.show : noop}
                />
                {i >= 3 && i < last && (
                  <ProjectExhibit
                    i={i}
                    active={i === p.stop}
                    message={p.posters[i]}
                    selected={i === p.focus}
                    show={p.show}
                  />
                )}
                {i === last + 1 && (
                  <group position={[-3.2, 0, zAt(i)]} rotation-y={Math.PI / 2}>
                    <Honors active={p.honor} choose={(h) => p.show(i, h)} />
                  </group>
                )}
                {i === end && (
                  <group position={[0, 0, zAt(end)]}>
                    <Block
                      at={[0, 1.91, -0.93]}
                      d={[6.4, 3.82, 0.15]}
                      c="#344b40"
                    />
                    <Pool z={0} />
                    <Desk
                      nearby={p.stop === end && !p.open}
                      notes={p.notes}
                      open={p.open}
                      read={p.read}
                    />
                  </group>
                )}
              </group>
            ),
        )}
      </group>
      <group ref={guide}>
        {!p.hidden && (
          <>
            <Suspense fallback={null}>
              <CatCompanion state={state} react={p.react} />
            </Suspense>
            <mesh rotation-x={-Math.PI / 2}>
              <planeGeometry args={[0.88, 1.24]} />
              <meshBasicMaterial transparent map={shadow} depthWrite={false} />
            </mesh>
          </>
        )}
      </group>
    </>
  );
}
export default function House(p: Props) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const sync = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);
  return (
    <Canvas
      frameloop={
        !visible ||
        p.writing ||
        p.honor === -2 ||
        (p.focus >= 3 && p.focus < last)
          ? "never"
          : "always"
      }
      dpr={p.lite ? 0.65 : Math.min(devicePixelRatio, 1.35)}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 1.45, 8], near: 0.045, far: 32 }}
      fallback={<a href="/resume">Quick Portfolio</a>}
    >
      <Suspense fallback={null}>
        <Finish lite={p.lite} />
        <Scene {...p} />
      </Suspense>
    </Canvas>
  );
}
