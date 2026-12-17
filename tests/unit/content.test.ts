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
