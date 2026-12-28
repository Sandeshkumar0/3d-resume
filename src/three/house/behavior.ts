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
  return activities[stop];
}
