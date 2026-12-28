import { test, expect } from "vitest";
import { pose, sample } from "../../src/three/house/path";
import { stations, indexAt, last, exhibits } from "../../src/data/journey";
import { projects } from "../../src/data/resume";
test("every station and exhibit resolves", () => {
  stations.forEach((s, i) => expect(indexAt(s)).toBe(i));
  projects.forEach((p) => expect(exhibits[p.title]?.kind).toBeTruthy());
});
test("camera and cat paths join continuously in both orientations", () => {
  for (const portrait of [true, false]) {
    const a = pose(),
      b = pose();
    for (const x of [
      0.1,
      0.22,
      0.35,
      ...stations.slice(3, last).map((v) => v + 0.15 / projects.length),
      0.75,
      0.84,
      0.9,
    ]) {
      sample(x - 0.000001, portrait, a);
      sample(x + 0.000001, portrait, b);
      for (const k of ["eye", "cat", "look"] as const)
        expect(a[k].distanceTo(b[k])).toBeLessThan(0.001);
    }
  }
});
