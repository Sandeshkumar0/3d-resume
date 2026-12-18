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
  "Keep asking why.",
  "Build a small version. Test the hardest assumption first.",
  "The work matters most when someone else can use it.",
  "Design for the day a dependency fails.",
  "Carry a lesson from every step into the next.",
  "Learn from the failed run.",
  "Build for a better tomorrow.",
];
// Centers and sizes on the architectural reference, in percent.
export const frames = [
  [0, 0, 0, 0],
  [24.4, 38, 10.5, 20],
  [50, 32, 14, 20],
  [58.5, 29.5, 31, 20],
  [20, 37, 12.5, 24],
  [47, 45, 11, 27],
  [13, 44, 10, 33],
  [47, 23, 33, 10],
  [79.8, 55.3, 4.3, 11],
];
export const pages: Entry[][] = [
  [],
  [about, ...experience, school, ...schools, goals],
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

// Engraving locations on the three bronze panels and two cabinet rails.
export const trophies: [number, number, number, number, string][] = [
  [40.5, 37, 13, 0, "Tata Steel"],
  [60.5, 37, 13, 1, "Emesys"],
  [80.5, 37, 13, 2, "Youth Red Cross"],
  [8, 87, 14, 3, "Smart India Hackathon"],
  [92, 87, 14, 4, "NSS & Youth Red Cross"],
];
export const album = [67.5, 84, 23, 9];
