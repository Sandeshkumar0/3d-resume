export const stops = [
  "Porch",
  "About me",
  "Education",
  "Projects",
  "Experience",
  "Skills",
  "Achievements",
  "Contact",
  "Guestbook",
  "Goodbye",
];
export const rooms = [0, 1, 2, 3, 6, 5, 4, 8];
export const activities = [
  "sit",
  "sit",
  "sleep",
  "watch",
  "groom",
  "sleep",
  "watch",
  "play",
  "sit",
  "sit",
];
export function goal(i: number) {
  return i === 9 || !i ? 3.4 : 1.56 - i * 1.42;
}
export function behavior(
  speed: number,
  idle: number,
  stop: number,
  reaction: string,
  age: number,
) {
  if (Math.abs(speed) > 0.03) return Math.abs(speed) > 1.65 ? "run" : "walk";
  if (age < 1.6) return reaction;
  if (idle > 42) return "sleep";
  if (idle > 22) return "groom";
  if (idle > 12) return "sit";
  return stop === 3 || stop === 4 || stop === 5 ? "sit" : activities[stop];
}

export const discoveries = ["toy", "box", "feed"];
export function porchPose(kind: string, age: number) {
  const t = Math.min(1, age / 0.65, Math.max(0, (3.4 - age) / 0.65));
  const progress = t * t * (3 - 2 * t);
  if (kind === "box")
    return { x: -1.03 * progress, y: 0.57 * Math.sin(progress * Math.PI) };
  if (kind === "feed")
    return { x: 0.96 * progress, y: 0.08 * Math.sin(progress * Math.PI) };
  return { x: 0, y: 0 };
}
