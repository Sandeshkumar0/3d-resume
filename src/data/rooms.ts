import {
  about,
  books,
  school,
  projects,
  awards,
  experience,
  skills,
  goals,
  sections,
  type Entry,
} from "./resume";
export type Spot = [number, number, string, Entry[]];
const timeline = [school, ...experience];
export const rooms: Spot[][] = [
  [],
  [
    [24, 39, "About", [about]],
    [46, 81, "Resume", []],
    [67, 82, "Journey", timeline],
    [88, 40, "Interests", [goals]],
  ],
  [
    [23, 39, "Foundations", books.slice(0, 5)],
    [50, 67, "KIIT", [school]],
    [78, 36, "Engineering", books.slice(5)],
  ],
  [
    [27, 52, "Backend", [projects[0], projects[7], projects[4]]],
    [43, 52, "AI", [projects[1], projects[5]]],
    [58, 52, "Rental", [projects[2], projects[6]]],
    [74, 60, "Canvas", [projects[3]]],
    [59, 28, "GitHub", []],
  ],
  [
    [21, 37, "Tata Steel", [experience[0]]],
    [41, 37, "Emesys", [experience[1]]],
    [61, 37, "Hackathon", [awards[1]]],
    [81, 37, "Leadership", [awards[0], awards[2]]],
  ],
  skills.map((s, i): Spot => [23 + i * 12, 48, s.title, [s]]),
  [
    [13, 40, "2023", timeline],
    [25, 45, "2025", [...experience]],
    [36, 48, "2026", [experience[1]]],
    [78, 47, "Next chapter", [goals]],
  ],
  [
    [
      25,
      48,
      "Simulation",
      [{ ...projects[1], title: "Prototype · PPO simulation" }],
    ],
    [
      50,
      61,
      "Vision",
      [{ ...experience[0], title: "Completed internship · Computer vision" }],
    ],
    [84, 48, "Puzzle", [{ ...projects[3], title: "Built · Cubenikal" }]],
  ],
  [
    [27, 49, "Future", [goals]],
    [64, 63, "Contact", sections.contact],
    [80, 56, "Profiles", sections.contact],
  ],
];
