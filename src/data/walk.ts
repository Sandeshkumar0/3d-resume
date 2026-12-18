import { experience, awards, school } from "./resume";
export const order = [1, 2, 3, 4, 6, 5, 7, 8];
export const milestones = [school, ...experience];
export const honors = [...experience, ...awards];
export const durations = [1, 1, 1, 4, 3, 1, 1, 2];
export const starts = durations.map((_, i) =>
  durations.slice(0, i).reduce((sum, d) => sum + d + 2, 0),
);
export const end = starts[7] + durations[7] + 1;
export function ease(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}
export function stop(room: number) {
  return starts[order.indexOf(room)] + 1.12;
}
export function at(value: number) {
  const p = Math.min(end, Math.max(0, value));
  const index = starts.filter((x) => x <= p).length - 1;
  const room = order[index],
    local = p - starts[index],
    stay = durations[index];
  const travel = Math.min(local, index === 7 ? 1 : stay + 2 - local);
  return {
    room,
    index,
    local,
    travel,
    inside: travel >= 0.94,
    progress: ease((local - 1) / stay),
    chapter: Math.max(0, Math.min(0.999, (local - 1) / stay)),
    scope: index === 7 ? ease((local - 1.55) / 1.1) : 0,
  };
}
