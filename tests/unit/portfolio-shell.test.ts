import { expect, test } from "vitest";
import { shell } from "../../src/data/portfolio-shell";

test("public portfolio files can be explored with familiar commands", () => {
  expect(shell("ls")).toContain("about.txt");
  expect(shell("ls projects/")).toContain("eudyaan.txt");
  expect(shell("cat ./about.txt")).toContain("Sandesh");
  expect(shell("cat projects/eudyaan.txt")).toContain("Node.js");
  expect(shell("pwd")).toBe("/home/visitor/portfolio");
  expect(shell("echo Hello visitor")).toBe("Hello visitor");
});

test("unknown paths and programs cannot access system content", () => {
  expect(shell("cat ../../.env")).toContain("file not found");
  expect(shell("cat __proto__")).toContain("file not found");
  expect(shell("ls /etc")).toContain("directory not found");
  expect(shell("sudo reboot")).toBeUndefined();
});
