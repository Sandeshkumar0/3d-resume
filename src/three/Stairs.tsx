import { useEffect, useRef } from "react";
import * as T from "three";

// Tread and riser boundaries in the 1672 × 941 reference. Each pair
// shares depth so the camera can climb past a vertical riser.
const rows = [
  0, 180, 428, 452, 454, 473, 475, 495, 498, 521, 524, 550, 553, 581, 586, 616,
  622, 655, 664, 701, 714, 755, 774, 818, 852, 902, 941,
];
const widths = [
  282, 282, 282, 282, 299, 299, 317, 317, 337, 337, 360, 360, 385, 385, 415,
  415, 450, 450, 489, 489, 535, 535, 590, 590, 667, 667, 754,
];
export default function Stairs({ progress }: { progress: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      gl = canvas.getContext("webgl2", { alpha: true });
    if (!gl) return;
    const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true });
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(53.13, 1672 / 941, 0.01, 20);
    const geo = new T.PlaneGeometry(1, 1, 96, rows.length - 1);
    const { position, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      const row = Math.floor(i / 97),
        v = rows[row] / 941,
        u = uv.getX(i);
      const x = ((u - 0.5) * 1672) / 941;
      const depth = 1.48 / Math.max(Math.abs(x), widths[row] / 941);
      position.setXYZ(i, x * depth, (0.5 - v) * depth, -depth);
      uv.setY(i, 1 - v);
    }
    let ready = false,
      dead = false;
    function paint() {
      if (!ready || dead) return;
      const t = Number(canvas.dataset.progress);
      camera.position.set(0, 0.71 * t, -2.22 * t);
      camera.rotation.x = -0.08 * t;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    }
    function resize() {
      renderer.setSize(
        Math.min(1600, canvas.clientWidth),
        Math.min(901, canvas.clientHeight),
        false,
      );
      paint();
    }
    const texture = new T.TextureLoader().load("/images/stairs.webp", () => {
      ready = true;
      resize();
    });
    texture.colorSpace = T.SRGBColorSpace;
    const material = new T.MeshBasicMaterial({
      map: texture,
      side: T.DoubleSide,
    });
    scene.add(new T.Mesh(geo, material));
    const observer = new MutationObserver(paint),
      size = new ResizeObserver(resize);
    observer.observe(canvas, {
      attributes: true,
      attributeFilter: ["data-progress"],
    });
    size.observe(canvas);
    return () => {
      dead = true;
      observer.disconnect();
      size.disconnect();
      geo.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, []);
  return <canvas aria-hidden ref={ref} data-progress={progress} />;
}
