// Distances in metres from the reference lens to left, right, ceiling,
// floor and rear planes. These approximate the rendered room perspectives.
const dimensions = [
  [0, 0, 0, 0, 0],
  [2.4, 2.1, 1.65, 1.25, 6.8],
  [2.9, 2.9, 1.7, 1.28, 4.1],
  [2.8, 3.1, 1.55, 1.15, 4.4],
  [3.25, 3.25, 1.65, 1.4, 3.9],
  [3.4, 3.4, 1.7, 1.5, 4.2],
  [1.45, 2, 1.75, 1.45, 11],
  [3.4, 3.2, 1.6, 1.35, 4.8],
  [6, 4.4, 3.8, 1.4, 18],
];
export const aspect = 830 / 464;
export function surface(room: number, u: number, v: number) {
  const [left, right, top, bottom, rear] = dimensions[room];
  const x = (u - 0.5) * aspect,
    y = 0.5 - v;
  const depth =
    1 / Math.max(-x / left, x / right, y / top, -y / bottom, 1 / rear);
  return [x * depth, y * depth, -depth] as const;
}
