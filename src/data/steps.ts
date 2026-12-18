// Tread and riser boundaries in the 1672 × 941 reference. Each pair
// shares depth so the camera can climb past a vertical riser.
export const rows = [
  0, 180, 428, 452, 454, 473, 475, 495, 498, 521, 524, 550, 553, 581, 586, 616,
  622, 655, 664, 701, 714, 755, 774, 818, 852, 902, 941,
];
export const widths = [
  282, 282, 282, 282, 299, 299, 317, 317, 337, 337, 360, 360, 385, 385, 415,
  415, 450, 450, 489, 489, 535, 535, 590, 590, 667, 667, 754,
];
export function pose(t: number) {
  return { height: 0.68 * t, distance: 2.22 * t, pitch: -0.08 * t };
}
// Use the same perspective projection as the lens so the lettering travels
// with each vertical face. Alternate risers leave space between labels.
export function stepTop(i: number, t: number) {
  const row = 22 - i * 4;
  const d = (1.48 * 941) / widths[row];
  const y = (0.5 - (rows[row] + rows[row + 1]) / 1882) * d;
  const { height, distance, pitch } = pose(t);
  if (d <= distance) return 200;
  const angle = Math.atan2(y - height, d - distance) - pitch;
  return 50 - 100 * Math.tan(angle);
}
