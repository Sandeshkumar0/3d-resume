import { useEffect, useRef } from "react";
import * as T from "three";

import { rows, widths, pose } from "../data/steps";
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
      const { height, distance, pitch } = pose(t);
      camera.position.set(0, height, -distance);
      camera.rotation.x = pitch;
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
