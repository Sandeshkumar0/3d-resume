import { experience, awards, school, schools } from "./resume";
export const order = [1, 2, 3, 4, 6, 5, 7, 8];
export const milestones = [...schools, school, ...experience];
export const honors = [...experience, ...awards];
export const durations = [3, 4, 5, 5, 9, 4, 3, 4];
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
  const release = room === 6 || room === 8 ? 3 : stay;
  const focus =
    ease((local - 1.2) / 0.66) * (1 - ease((local - release) / 0.65));
  const climb = room === 6 ? Math.max(0, Math.min(5, (local - 4.4) / 1.05)) : 0;
  const step = Math.min(4, Math.floor(climb));
  const flight = (step + ease((climb - step - 0.45) / 0.55)) / 5;
  const stairs = room === 6 ? ease((local - 3.82) / 0.58) : 0;
  return {
    focus,
    release,
    stairs,
    flight,
    step,
    reading: Math.max(0, Math.min(0.999, (local - 1.86) / (release - 1.86))),
    room,
    index,
    local,
    travel,
    inside: travel >= 0.94,
    progress: ease((local - 1) / stay),
    chapter: Math.max(0, Math.min(0.999, (local - 1) / stay)),
    scope: index === 7 ? ease((local - 3.78) / 1.05) : 0,
  };
}
export const years = ["2020", "2022", "2023", "2025", "2026"];
export const captions = [
  "Class 10",
  "Class 12",
  "B.Tech · Computer Science and Engineering",
  "AI/ML Developer Intern",
  "AI Full Stack Developer Intern",
];
