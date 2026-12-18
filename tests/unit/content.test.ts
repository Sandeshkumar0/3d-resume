import { expect, test } from "vitest";
import { rooms } from "../../src/data/rooms";
import { projects, names } from "../../src/data/resume";
import { existsSync } from "node:fs";
test("all rooms have named, accessible targets and images", () => {
  expect(rooms).toHaveLength(names.length);
  rooms.slice(1).forEach((spots, i) => {
    expect(existsSync("public/images/" + (i + 1) + ".webp")).toBeTruthy();
    expect(new Set(spots.map((s) => s[2])).size).toEqual(spots.length);
    expect(spots.length).toBeGreaterThan(0);
  });
});
test("all projects accessible in lab", () =>
  expect(rooms[3].flatMap((s) => s[3])).toEqual(
    expect.arrayContaining(projects),
  ));
import { aspect, surface } from "../../src/three/geometry";
test("all room anchors project back to their reference pixels", () => {
  rooms.slice(1).forEach((spots, i) => {
    for (const [x, y] of spots) {
      const [a, b, z] = surface(i + 1, x / 100, y / 100);
      expect(z).toBeLessThan(-1);
      expect(0.5 - a / z / aspect).toBeCloseTo(x / 100);
      expect(0.5 + b / z).toBeCloseTo(y / 100);
    }
  });
});
import { at, end, order, stop, starts } from "../../src/data/walk";
test("scroll route has reversible crossings, a staircase and telescope finish", () => {
  expect(new Set(order).size).toBe(8);
  order.forEach((room) =>
    expect(at(stop(room))).toMatchObject({ room, inside: true }),
  );
  starts.slice(1).forEach((x) => {
    expect(at(x - 0.001).travel).toBeCloseTo(at(x + 0.001).travel);
  });
  expect(at(0).inside).toBe(false);
  expect(at(starts[4]).room).toBe(6);
  expect(at(end)).toMatchObject({ room: 8, scope: 1 });
});
import { milestones } from "../../src/data/walk";
test("camera focuses and returns before five ordered landings", () => {
  for (const [i, room] of order.entries()) {
    expect(at(stop(room)).focus).toBe(0);
    expect(at(starts[i] + 2).focus).toBe(1);
    expect(at(starts[i] + at(stop(room)).release + 0.7).focus).toBe(0);
  }
  expect(milestones.map((e) => e.body.match(/20\d\d/)?.[0])).toEqual([
    "2020",
    "2022",
    "2023",
    "2025",
    "2026",
  ]);
  milestones.forEach((_, i) =>
    expect(at(starts[4] + 4.6 + i * 1.05).step).toBe(i),
  );
});
