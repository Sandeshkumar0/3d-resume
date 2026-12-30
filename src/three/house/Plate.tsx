import { useMemo, useEffect } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";
import { records } from "../../data/studio";

function draw(id: number) {
  const r = records[id],
    cv = document.createElement("canvas");
  cv.width = 1280;
  cv.height = 680;
  const g = cv.getContext("2d")!,
    ink = "#102530",
    paper = "#fff2d8",
    accent = r.color;
  g.fillStyle = ink;
  g.fillRect(0, 0, 1280, 680);
  function line(points: number[][], color: string, width = 3) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.stroke();
  }
  function dot(x: number, y: number, radius: number, color: string) {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, radius, 0, Math.PI * 2);
    g.fill();
  }
  function label(s: string, x: number, y: number, size = 34, color = paper) {
    g.fillStyle = color;
    g.font = size + "px monospace";
    g.fillText(s, x, y);
  }
  for (let i = 0; i < 1280; i += 32)
    for (let j = 0; j < 680; j += 32) dot(i, j, 1.6, "#ffffff32");
  label(
    "FIG. 0" + (id + 1) + "   /   " + r.category.toUpperCase(),
    52,
    75,
    36,
    paper,
  );
  line(
    [
      [52, 108],
      [1228, 108],
    ],
    accent,
  );
  const steps = Object.keys(r.steps).slice(0, 4);
  steps.forEach((s, j) => {
    const y = 197 + j * 110;
    dot(807, y, 22, accent);
    if (j)
      line(
        [
          [807, y - 110],
          [807, y],
        ],
        accent,
      );
    label(s, 850, y + 10, 32);
  });
  if (r.kind === "agents") {
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 6; j++) {
        g.fillStyle =
          (i === 4 && j < 4) || (i === 7 && j > 3) ? "#859a8b" : "#28444a";
        g.fillRect(55 + i * 66, 160 + j * 66, 62, 62);
      }
    line(
      [
        [86, 258],
        [215, 258],
        [215, 455],
        [478, 455],
        [478, 192],
        [680, 192],
      ],
      accent,
      8,
    );
    dot(215, 258, 24, accent);
    dot(279, 390, 22, "#75c9ee");
    dot(608, 323, 23, "#ec7054");
  } else if (r.kind === "market") {
    const path = [];
    for (let j = 0; j < 21; j++) {
      const x = 69 + j * 31,
        y = 466 - j * 12 + Math.sin(j * 1.4) * 52;
      path.push([x, y - 60]);
      g.fillStyle = j % 3 ? accent : "#da7561";
      g.fillRect(x, y, 20, 552 - y);
    }
    line(path, paper, 6);
  } else if (r.kind === "booking") {
    for (let i = 0; i < 28; i++) {
      const x = 55 + (i % 7) * 94,
        y = 163 + Math.floor(i / 7) * 95;
      g.fillStyle = i >= 9 && i <= 11 ? accent : "#29444b";
      g.fillRect(x, y, 86, 86);
      label(String(i + 1), x + 20, y + 55, 35);
    }
  } else if (r.kind === "research" || r.kind === "supply") {
    for (let j = 0; j < 3; j++) {
      const y = 193 + j * 154;
      line(
        [
          [102, 352],
          [350, y],
          [640, 352],
        ],
        accent,
        6,
      );
      dot(350, y, 62, accent);
      label(
        r.kind === "supply" ? ["PO", "INV", "ID"][j] : ["01", "02", "03"][j],
        314,
        y + 12,
        36,
        ink,
      );
    }
    for (const x of [104, 640]) {
      dot(x, 352, 70, paper);
      label(x === 104 ? "IN" : "OUT", x - 34, 365, 35, ink);
    }
  }
  label("ILLUSTRATION    /    " + r.slug, 55, 632, 26);
  const map = new CanvasTexture(cv);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
export function Plate({ id }: { id: number }) {
  const map = useMemo(() => draw(id), [id]);
  useEffect(() => () => map.dispose(), [map]);
  return (
    <mesh position-z={0.255}>
      <planeGeometry args={[2.76, 1.47]} />
      <meshBasicMaterial map={map} toneMapped={false} />
    </mesh>
  );
}
