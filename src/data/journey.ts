import { projects } from "./resume";
export const exhibits: Record<
  string,
  {
    kind: string;
    color: string;
    summary: string;
    image?: number;
    problem: string;
  }
> = {
  eUdyaan: {
    kind: "garden",
    color: "#76b799",
    image: 0,
    summary: "A mental wellness backend for finding care and recording moods.",
    problem:
      "How can people find support while sensitive requests are checked and flagged for review?",
  },
  "Cooperative Multi-Agent Reinforcement Learning": {
    kind: "agents",
    color: "#e6af68",
    summary:
      "A survival simulation where two kinds of agents learn to cooperate.",
    problem:
      "Can agents learn complementary roles against a pathfinding opponent?",
  },
  AeroDrive: {
    kind: "car",
    color: "#c85943",
    image: 1,
    summary:
      "A car rental prototype with fleet browsing and date-based reservations.",
    problem:
      "How do bookings, uploads and cancellations fit into one authenticated workflow?",
  },
  Cubenikal: {
    kind: "cube",
    color: "#96b6d8",
    image: 2,
    summary: "A dependency-free, interactive 3D puzzle.",
    problem:
      "How can a browser draw and manipulate a spatial puzzle without a rendering library?",
  },
  "Stock Trading Simulation Platform": {
    kind: "market",
    color: "#86c9b9",
    summary: "Virtual trading and portfolio management in Java.",
    problem: "How can a user practice trades without moving real money?",
  },
  "Multi-Agent Research System": {
    kind: "research",
    color: "#b7a4d5",
    summary: "A coordinated workflow from research question to report.",
    problem:
      "How can multiple agents share the work of gathering information and preparing a report?",
  },
  "Car Rental Management System": {
    kind: "booking",
    color: "#dca058",
    summary: "Vehicle and booking management through Django and REST.",
    problem:
      "How can authenticated users manage vehicles and reservations together?",
  },
  VendorLink: {
    kind: "supply",
    color: "#cd8662",
    summary: "A shared workspace for vendors, orders and invoices.",
    problem: "How can purchasing teams keep vendor and order records together?",
  },
};
export const chapters = [
  "Welcome home",
  "About me",
  "Technical skills",
  "Projects",
  "Experience",
  "Achievements",
  "Education",
  "Guestbook & contact",
];
export const bounds = [0, 0.1, 0.22, 0.35, 0.65, 0.75, 0.84, 0.9];
export const last = projects.length + 3;
export const stations = [
  0,
  0.16,
  0.285,
  ...projects.map((_, i) => 0.35 + (0.3 * (i + 0.5)) / projects.length),
  0.7,
  0.795,
  0.87,
  0.97,
];
export const chapter = (i: number) => (i < 3 ? i : i < last ? 3 : i - last + 4);
export const indexAt = (p: number) => {
  const c = bounds.findLastIndex((v) => p >= v);
  return c < 3
    ? c
    : c === 3
      ? 3 +
        Math.min(
          projects.length - 1,
          Math.floor(((p - 0.35) * projects.length) / 0.3),
        )
      : last + c - 4;
};
export const zAt = (i: number) => (i === 0 ? 3.4 : -2.4 - (i - 1) * 5.6);
export const side = (i: number) => (i === 2 || i === last ? -1 : 1);
export const end = last + 3;
export const titles = stations.map(
  (_, i) => projects[i - 3]?.title ?? chapters[chapter(i)],
);
