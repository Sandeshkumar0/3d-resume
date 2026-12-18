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
  [59, 30, 32, 23],
  [20, 37, 15, 30],
  [50, 40, 24, 33],
  [13, 44, 12, 54],
  [47, 23, 35, 17],
  [79, 34, 25, 28],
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

// Wall centre, width, linked page and short engraved title.
export const exhibits: [number, number, number, number, string][][] = [
  [],
  [
    [90.5, 36, 12, 5, "Tata Steel"],
    [90.5, 46, 12, 6, "Emesys"],
  ],
  [
    [25, 33, 16, 0, "KIIT"],
    [75, 33, 16, 1, "DAV Public School"],
  ],
  [
    [24, 54, 12, 0, "eUdyaan"],
    [57, 54, 13, 2, "AeroDrive"],
  ],
  [
    [40.5, 37, 14, 0, "Tata Steel"],
    [60.5, 37, 14, 1, "Emesys"],
    [80.5, 37, 14, 2, "Youth Red Cross"],
    [32, 62, 22, 3, "Smart India Hackathon"],
    [69, 62, 22, 4, "NSS & Youth Red Cross"],
  ],
  [
    [24, 37, 16, 0, "Backend"],
    [76, 37, 16, 4, "AI / ML"],
  ],
  [],
  [[75, 36, 17, 0, rooms[7][0][3][0].title]],
  [[79, 53, 22, 1, "Contact"]],
];
