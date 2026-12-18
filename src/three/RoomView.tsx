import { useEffect, useRef } from "react";
import * as T from "three";
import { surface, aspect } from "./geometry";
import { rooms } from "../data/rooms";

export default function RoomView({
  room,
  focus,
}: {
  room: number;
  focus: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      host = canvas.parentElement!;
    const context = canvas.getContext("webgl2", { alpha: true });
    if (!context) return;
    const renderer = new T.WebGLRenderer({ canvas, context, alpha: true });
    const camera = new T.PerspectiveCamera(
      (2 * Math.atan(0.5) * 180) / Math.PI,
      aspect,
      0.05,
      24,
    );
    const scene = new T.Scene();
    const geometry = new T.PlaneGeometry(1, 1, 128, 72);
    const { position, uv } = geometry.attributes;
    for (let i = 0; i < position.count; i++) {
      position.setXYZ(i, ...surface(room, uv.getX(i), 1 - uv.getY(i)));
    }
    const anchors = rooms[room].map(([x, y, label], i) => ({
      point: new T.Vector3(...surface(room, x / 100, y / 100)),
      label,
      button: host.querySelectorAll<HTMLButtonElement>(".mark")[i],
    }));
    let frame = 0,
      ready = false,
      disposed = false;
    const target = new T.Vector3(0, 0, 0.12);
    const pointer = new T.Vector2();
    const projected = new T.Vector3();
    const texture = new T.TextureLoader().load(
      "/images/" + room + ".webp",
      () => {
        ready = true;
        wake();
      },
    );
    texture.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({ map: texture });
    scene.add(new T.Mesh(geometry, material));
    let lastFrame = 0;
    function draw(now: number) {
      frame = 0;
      const selected = anchors.find((a) => a.label === canvas.dataset.focus);
      if (selected)
        target
          .copy(selected.point)
          .multiplyScalar(Math.min(0.095, 0.24 / -selected.point.z));
      else target.set(pointer.x * 0.052, pointer.y * 0.027, 0);
      const elapsed = lastFrame ? Math.min(now - lastFrame, 200) : 16;
      lastFrame = now;
      camera.position.lerp(target, 1 - Math.exp(-elapsed / 90));
      camera.zoom = selected ? 1.12 : 1.075;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      canvas.dataset.rendered = "true";
      for (const { point, button } of anchors) {
        projected.copy(point).project(camera);
        button.style.left = 50 + 50 * projected.x + "%";
        button.style.top = 50 - 50 * projected.y + "%";
      }
      if (camera.position.distanceToSquared(target) > 0.0000002) wake();
    }
    function wake() {
      if (!disposed && ready && !frame) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const w = Math.min(
        1120,
        host.clientWidth * Math.min(1.4, devicePixelRatio),
      );
      renderer.setSize(w, w / aspect, false);
      wake();
    }
    function move(e: PointerEvent) {
      if (e.pointerType === "touch" || canvas.dataset.focus) return;
      const rect = host.getBoundingClientRect();
      pointer.set(
        ((e.clientX - rect.left) * 2) / rect.width - 1,
        1 - ((e.clientY - rect.top) * 2) / rect.height,
      );
      wake();
    }
    function reset() {
      pointer.set(0, 0);
      wake();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const changes = new MutationObserver(reset);
    changes.observe(canvas, {
      attributes: true,
      attributeFilter: ["data-focus"],
    });
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", reset);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      changes.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", reset);
      anchors.forEach(({ button }, i) => {
        button.style.left = rooms[room][i][0] + "%";
        button.style.top = rooms[room][i][1] + "%";
      });
      geometry.dispose();
      texture.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [room]);
  return (
    <canvas className="room-view" aria-hidden ref={ref} data-focus={focus} />
  );
}
