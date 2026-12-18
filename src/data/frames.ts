import {
  about,
  awards,
  books,
  experience,
  goals,
  projects,
  school,
  schools,
  skills,
  sections,
  type Entry,
} from "./resume";
import { rooms } from "./rooms";
export const quotes = [
  "",
  "Start with the person who will use what you build.",
  "Keep asking why, especially when the answer seems obvious.",
  "Build a small version. Test the hardest assumption first.",
  "The work matters most when someone else can use it.",
  "Design for the day a dependency fails.",
  "Carry a lesson from every step into the next.",
  "A failed experiment is worth keeping when you know why it failed.",
  "Choose problems that make life easier for someone else.",
];
// Centers and sizes on the architectural reference, in percent.
export const frames = [
  [0, 0, 0, 0],
  [24, 37, 13, 31],
  [50, 31, 25, 34],
  [58, 28, 30, 24],
  [41, 37, 15, 31],
  [50, 40, 24, 33],
  [13, 44, 12, 54],
  [50, 33, 28, 28],
  [79, 35, 25, 31],
];
export const pages: Entry[][] = [
  [],
  [about, goals, ...schools, school, ...experience],
  [school, ...schools, ...books],
  [...projects, { title: "GitHub", body: "Contribution calendar" }],
  [...experience, ...awards],
  [
    ...skills,
    {
      title: "Request flow",
      body: "Follow an example request through the stack.",
    },
  ],
  [{ title: "My timeline", body: "" }],
  rooms[7].flatMap((s) => s[3]),
  [goals, ...sections.contact],
];
