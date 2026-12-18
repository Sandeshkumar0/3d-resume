import { useEffect, useRef } from "react";
import * as T from "three";
import { surface, aspect } from "./geometry";
import { frames } from "../data/frames";

export default function RoomView({
  room,
  focus,
}: {
  room: number;
  focus: number;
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
    const [x, y] = frames[room];
    const point = new T.Vector3(...surface(room, x / 100, y / 100));
    let frame = 0,
      ready = false,
      disposed = false;
    const target = new T.Vector3();
    const pointer = new T.Vector2();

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
      const amount = Number(canvas.dataset.focus);
      if (amount > 0) target.copy(point).multiplyScalar(0.18 * amount);
      else target.set(pointer.x * 0.035, pointer.y * 0.02, 0);
      const elapsed = lastFrame ? Math.min(now - lastFrame, 200) : 16;
      lastFrame = now;
      camera.position.lerp(target, 1 - Math.exp(-elapsed / 90));
      camera.zoom = 1 + amount * 3.4;
      const dx = (x / 100 - 0.5) * amount,
        dy = (y / 100 - 0.5) * amount;
      camera.setViewOffset(
        1000 * aspect,
        1000,
        dx * 1000 * aspect,
        dy * 1000,
        1000 * aspect,
        1000,
      );
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      canvas.dataset.rendered = "true";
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
      if (e.pointerType === "touch" || Number(canvas.dataset.focus)) return;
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
