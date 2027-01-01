import { useEffect, useState } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

export default function UbuntuScreen() {
  const [texture] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 564;
    const c = canvas.getContext("2d")!;
    const bg = c.createLinearGradient(0, 0, 1024, 564);
    bg.addColorStop(0, "#772953");
    bg.addColorStop(1, "#dd4814");
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 564);
    c.fillStyle = "#241f31";
    c.fillRect(0, 0, 1024, 42);
    c.fillStyle = "#ffffff";
    c.font = "22px sans-serif";
    c.fillText("Activities", 20, 29);
    c.fillText("Ubuntu · Sandesh's portfolio", 370, 29);
    c.fillStyle = "#29232b";
    c.fillRect(0, 42, 70, 522);
    ["⌂", ">_", "▤"].forEach((icon, i) => {
      c.fillStyle = i === 1 ? "#e95420" : "#635669";
      c.fillRect(12, 70 + i * 72, 46, 46);
      c.fillStyle = "white";
      c.font = "24px monospace";
      c.fillText(icon, 18, 101 + i * 72);
    });
    c.fillStyle = "#300a24";
    c.fillRect(108, 90, 870, 408);
    c.fillStyle = "#363139";
    c.fillRect(108, 90, 870, 45);
    c.fillStyle = "#f4f4f4";
    c.font = "22px sans-serif";
    c.fillText("Terminal — visitor@sandesh", 135, 120);
    c.fillStyle = "#e95420";
    c.beginPath();
    c.arc(950, 112, 13, 0, Math.PI * 2);
    c.fill();
    c.font = "26px monospace";
    [
      "visitor@sandesh:~$ help",
      "Explore my projects, experience",
      "and story with a command.",
      "",
      "Click to open terminal  >_",
    ].forEach((line, i) => {
      c.fillStyle = i === 0 ? "#8ae234" : "#f4edf1";
      c.fillText(line, 140, 185 + i * 57);
    });
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    return map;
  });
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh>
      <planeGeometry args={[1.49, 0.82]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}
