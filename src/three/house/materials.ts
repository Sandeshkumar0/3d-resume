import { DataTexture, LinearFilter, RepeatWrapping } from "three";

// Shared grayscale material maps. Generate once without network requests.
function grain(kind: "fur" | "wood" | "shadow") {
  const size = 256,
    bytes = new Uint8Array(size * size * 4);
  let seed = 752;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      const noise = seed / 4294967296;
      const wave =
        y + 0.6 * Math.sin(x / 37 + y * 0.04) + 1.4 * Math.sin(x / 67);
      const fiber = Math.sin(x * 1.9 + Math.sin(y * 0.14 + x * 0.02));
      const value =
        kind === "wood"
          ? 198 +
            25 * Math.sin(wave * 0.91) +
            16 * Math.sin(wave * 3) +
            15 * noise
          : kind === "fur"
            ? 204 + 26 * fiber + 24 * noise
            : 0;
      const alpha =
        kind === "shadow"
          ? Math.max(0, 1 - ((x - 128) ** 2 + (y - 128) ** 2) / 16384) ** 2 *
            155
          : 255;
      bytes.set([value, value, value, alpha], (y * size + x) * 4);
    }
  const t = new DataTexture(bytes, size, size);
  t.minFilter = t.magFilter = LinearFilter;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}
export const fur = grain("fur"),
  wood = grain("wood"),
  shadow = grain("shadow");
