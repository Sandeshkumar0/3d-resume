import { it, expect, beforeAll } from "vitest";
import { randomUUID } from "node:crypto";
import { list, moderate, stats, submit } from "../../src/server/book";
import { behavior, goal } from "../../src/three/house/behavior";
const token = randomUUID();
beforeAll(() => {
  delete process.env.BOOK_DATABASE_URL;
  process.env.BOOK_PATH = ":memory:";
  process.env.BOOK_ADMIN = token;
});
const get = () =>
  new Request("https://example.org/", {
    headers: { authorization: "Bearer " + token },
  });
function send(body: object) {
  return submit(
    new Request("https://example.org/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}
it("keeps anonymous signatures private until reviewed and removes rejected entries from statistics", async () => {
  const input = {
    visitor_name: "Private",
    country: "Private",
    is_anonymous: true,
    message: "Good visit",
  };
  expect((await send(input)).status).toBe(201);
  expect((await send(input)).status).toBe(409);
  expect((await (await list(get())).json()).items).toEqual([]);
  expect((await list(new Request("https://example.org/"), true)).status).toBe(
    401,
  );
  const n = (await (await list(get(), true)).json()).items[0];
  expect(JSON.stringify(n)).not.toContain("Private");
  for (const status of ["APPROVED", "REJECTED"]) {
    const r = new Request(get(), {
      method: "PATCH",
      body: JSON.stringify({ status, featured: true }),
    });
    expect((await moderate(r, n.id)).status).toBe(200);
    expect((await (await stats()).json()).total).toBe(
      status === "APPROVED" ? 1 : 0,
    );
    expect((await (await list(get())).json()).items.length).toBe(
      status === "APPROVED" ? 1 : 0,
    );
  }
  expect(
    (await moderate(new Request(get(), { method: "DELETE" }), n.id)).status,
  ).toBe(200);
  expect((await (await list(get(), true)).json()).items).toEqual([]);
});
it("rejects invalid content, automated submissions and excessive requests", async () => {
  for (const message of [
    "",
    "<b>hey</b>",
    "x".repeat(501),
    "https://example.org",
  ])
    expect((await send({ visitor_name: "A", message })).status).toBe(400);
  expect(
    (await send({ website: "bot", visitor_name: "A", message: "Hello" }))
      .status,
  ).toBe(400);
  for (let i = 0; i < 30; i++) await send({});
  expect((await send({})).status).toBe(429);
});
it("prioritizes walking over sleep and returns to the porch", () => {
  expect(behavior(-1, 60, 1, "pet", 0)).toBe("walk");
  expect(behavior(0, 60, 1, "pet", 4)).toBe("sleep");
  expect(behavior(0, 0, 8, "pet", 0.1)).toBe("pet");
  expect(goal(0)).toBe(goal(9));
  expect(goal(8)).toBeGreaterThan(-10.15);
});
it("lands in the box and returns to the aisle after each interaction", async () => {
  const { porchPose, discoveries } =
    await import("../../src/three/house/behavior");
  for (const action of discoveries) {
    expect(porchPose(action, 0).x).toBeCloseTo(0);
    expect(porchPose(action, 3.5).x).toBeCloseTo(0);
  }
  expect(porchPose("box", 0.325).y).toBeGreaterThan(0.35);
  expect(porchPose("box", 1).x).toBeCloseTo(-1.03);
  expect(porchPose("feed", 1).x).toBeCloseTo(0.96);
});
