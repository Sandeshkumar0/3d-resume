import { end, starts, years } from "../../src/data/walk";
import { test, expect } from "@playwright/test";
import { names } from "../../src/data/resume";
import sharp from "sharp";
const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
});
test.afterEach(() => expect(errors).toEqual([]));
test("reduced motion tour, object details and keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Explore My World" }).click();
  for (const room of names.slice(1)) {
    await expect(page.locator("h1")).toHaveText(room);
    await expect(page.locator(".inscription strong")).not.toBeEmpty();
    await page.locator(".inscription").click();
    await expect(page.locator(".paper")).toBeVisible();
    await expect(page.locator("dialog")).not.toBeVisible();
    await expect(page.locator(".paper")).not.toContainText("+");
    await expect(page.locator(".paper a[download]")).toHaveAttribute(
      "href",
      /pdf$/,
    );
    if (room === "Engineering Lab") {
      await expect(page.locator(".paper")).toContainText("eUdyaan");
      await page.getByText("REST request", { exact: true }).click();
      await expect(page.locator(".print")).toContainText("feeds");
      await page
        .getByLabel("Choose entry")
        .selectOption({ label: "9 / 9 · GitHub" });
      await expect(page.locator(".print")).toContainText(
        /unavailable|contributions/,
        { timeout: 15000 },
      );
    }
    await page.getByText(/Back to room/).click();
    await expect(page.locator(".inscription")).toBeVisible();
    await page.keyboard.press("ArrowRight");
  }
  await page.getByRole("button", { name: "Floor Plan" }).click();
  await page.getByText(/03 Engineering Lab/).click();
  await page.getByRole("button", { name: "Terminal" }).click();
  await page.getByLabel("Command").fill("/projects");
  await page.keyboard.press("Enter");
  await expect(page.locator("dialog")).toContainText("VendorLink");
});
test("independent recruiter view and download", async ({ page }) => {
  await page.goto("/resume");
  await expect(page.locator("canvas")).toHaveCount(0);
  await expect(page.locator("#experience")).toContainText("Tata Steel");
  const download = page.waitForEvent("download");
  await page
    .getByText(/Download PDF/)
    .first()
    .click();
  expect((await download).suggestedFilename()).toMatch(/pdf$/);
  await expect(
    page.getByRole("link", { name: "LinkedIn", exact: true }).first(),
  ).toHaveAttribute("href", /linkedin.com/);
});
test("mobile no WebGL", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() =>
    Object.defineProperty(window, "WebGL2RenderingContext", {
      value: undefined,
    }),
  );
  await page.goto("/");
  await page.screenshot({ path: "test-results/mobile.jpg" });
  await page.getByRole("button", { name: "Explore My World" }).click();
  await expect(page.locator("h1")).toHaveText("Living Room");
  await page.screenshot({ path: "test-results/interior.jpg" });
  await page.locator(".inscription").click();
  await page.getByLabel("Choose entry").selectOption("4");
  await expect(page.locator(".print")).toContainText("KIIT");
});
test("localized ripple, damping, touch and entry cleanup", async ({
  browser,
}) => {
  const p = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1000, height: 720 },
  });
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await p.clock.install();
  await p.goto("/");
  const water = p.locator("canvas");
  await water.waitFor();
  await p.waitForTimeout(850);
  await p.clock.pauseAt(new Date(Date.now() + 60000));
  const before = await p.screenshot({ path: "test-results/desktop.png" });
  await p.mouse.move(800, 350);
  await p.clock.runFor(32);
  await expect(water).toHaveCSS("opacity", "1");
  const after = await p.screenshot();
  async function change(left: number) {
    const crop = (buf: Buffer) =>
      sharp(buf)
        .extract({ left, top: 290, width: 120, height: 120 })
        .raw()
        .toBuffer();
    const a = await crop(before),
      b = await crop(after);
    return a.reduce((n, v, i) => n + Math.abs(v - b[i]), 0) / a.length;
  }
  expect(await change(740)).toBeGreaterThan(1);
  expect(await change(10)).toBeLessThan(2);
  await p.clock.fastForward(2100);
  await expect(water).toHaveCSS("opacity", "1");
  await p.screenshot({ path: "test-results/color.jpg" });
  await p.mouse.move(-10, -10);
  await p.clock.fastForward(2100);
  await expect(water).toHaveCSS("opacity", "0");
  await p.touchscreen.tap(820, 370);
  await p.clock.runFor(32);
  await expect(water).toHaveCSS("opacity", "1");
  await p.clock.resume();
  await p.getByRole("button", { name: "Explore My World" }).click();
  await expect(p.getByText("Skip →")).toBeVisible();
  await expect(p.getByText("Ground floor", { exact: true })).toBeVisible({
    timeout: 15000,
  });
  await p.getByRole("button", { name: "Enter Living Room" }).click();
  await expect(p.locator("h1")).toHaveText("Living Room", { timeout: 15000 });
  await expect(p.locator(".entry canvas,main > canvas")).toHaveCount(0);
  await expect(p.locator(".room-view")).toHaveAttribute(
    "data-rendered",
    "true",
  );
  await p.close();
});
test("skip entry and walk through a cache miss", async ({ page }) => {
  await page.goto("/");
  await page.locator("canvas").waitFor();
  await page.getByRole("button", { name: "Explore My World" }).click();
  await page.getByText("Skip →").click();
  await expect(page.locator("h1")).toHaveText("Living Room");
  await page.goto("/#Server-Room");
  await page.locator(".inscription").click();
  await page.getByLabel("Choose entry").selectOption("6");
  await expect(page.locator(".print")).toContainText("Follow a request", {
    timeout: 15000,
  });
  await page.getByRole("button", { name: "Database", exact: true }).click();
  await expect(page.locator(".print")).toContainText("refresh the cache");
  await page.getByText(/Cache miss/).click();
  await expect(
    page.getByRole("button", { name: "Database", exact: true }),
  ).toHaveCount(0);
});
test("room camera tracks anchors and releases the previous canvas", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/#Living-Room");
  for (const [i, name] of names.slice(1).entries()) {
    await expect(page.locator("h1")).toHaveText(name);
    const scene = page.locator(".room-view");
    await expect(scene).toHaveAttribute("data-rendered", "true", {
      timeout: 15000,
    });
    await expect(page.locator("canvas")).toHaveCount(1);
    if (i === 0 || i === 2 || i === 5) {
      await page.waitForTimeout(850);
      await page.screenshot({ path: "test-results/room-" + (i + 1) + ".jpg" });
    }
    if (!i) {
      await page.locator(".inscription").click();
      await expect(scene).toHaveAttribute("data-focus", "1", {
        timeout: 15000,
      });
      await page.keyboard.press("Escape");
      await expect(scene).toHaveAttribute("data-focus", "0", {
        timeout: 15000,
      });
    }
    await page.keyboard.press("ArrowRight");
  }
  await expect(page.locator(".room-view")).toHaveCount(0);
});
test("scroll approaches doors, backs out, climbs and reaches goals", async ({
  page,
}) => {
  test.setTimeout(150000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/#Ground-Floor");
  await expect(page.locator(".portal")).toHaveCount(4);
  const move = async (p: number) => {
    await page.evaluate((x) => scrollTo(0, innerHeight * 0.85 * x), p);
    await expect
      .poll(
        async () =>
          Number.parseFloat(
            await page
              .locator(".walk-progress i")
              .evaluate((el) => el.style.width),
          ),
        { timeout: 20000 },
      )
      .toBeCloseTo((p / end) * 100, 1);
  };
  await page.screenshot({ path: "test-results/ground.jpg" });
  await move(0.58);
  await expect(page.locator(".beyond i")).toHaveCount(2);
  await page.screenshot({ path: "test-results/doors.jpg" });
  await move(1.2);
  await expect(page.locator("h1")).toHaveText("Living Room");
  await move(starts[1]);
  await expect(page.locator(".foyer")).toBeVisible();
  await move(starts[3] + 2);
  await expect(page.locator(".paper")).toContainText("Tata Steel");
  await move(starts[3] + 3.3);
  await expect(page.locator(".paper")).toContainText("Domain Coordinator");
  const base = starts[4];
  await move(base + 1.1);
  await page.screenshot({ path: "test-results/gallery.jpg" });
  await move(base + 2);
  await expect(page.locator(".years li")).toHaveCount(5);
  await expect(page.locator(".paper")).toContainText(
    "Paradise Children Academy",
  );
  await page.screenshot({ path: "test-results/reading.jpg" });
  await move(base + 3.7);
  await expect(page.locator(".inscription")).toBeVisible();
  for (const [i, year] of years.entries()) {
    await move(base + 4.6 + i * 1.05);
    await expect(page.locator(".landing")).toContainText(year);
    await expect(page.locator(".riser[aria-current]")).toContainText(year);
    await page.screenshot({ path: "test-results/stair-" + i + ".jpg" });
  }
  await move(starts[5]);
  await expect(page.locator(".hall-title")).toContainText("Upper floor");
  await move(starts[7] + 1.1);
  await page.getByRole("button", { name: /Look through telescope/ }).click();
  await expect(page.locator("main")).toHaveAttribute(
    "data-stage",
    "telescope",
    { timeout: 15000 },
  );
  await move(end);
  await expect(page.locator(".scope")).toContainText("distributed systems");
  await page.setViewportSize({ width: 915, height: 800 });
  await page.waitForTimeout(400);
  await move(base + 1.11);
  await page.screenshot({ path: "test-results/tablet.jpg" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await move(base + 2);
  await page.screenshot({ path: "test-results/phone-frame.jpg" });
  await move(base + 7.8);
  await page.screenshot({ path: "test-results/phone-stairs.jpg" });
});
test("minimal portrait and furnished plan open every room", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Sandesh Kumar");
  await expect(page.locator("footer,.continue,.intro")).toHaveCount(0);
  await expect(page.locator(".plate")).toHaveCSS("filter", "grayscale(1)");
  for (const [j, name] of names.slice(1).entries()) {
    await page.getByRole("button", { name: "Floor Plan" }).click();
    await expect(page.locator(".dollhouse button")).toHaveCount(8);
    if (j === 0) await page.screenshot({ path: "test-results/map.jpg" });
    if (j === 4) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: "test-results/phone-map.jpg" });
    }
    await page
      .locator(".dollhouse")
      .getByRole("button", { name, exact: true })
      .click();
    await expect(page.locator("h1")).toHaveText(name);
    await expect(page.locator("footer,.continue")).toHaveCount(0);
  }
});
test("wall mounts, direct résumé and shell history at tablet width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 950, height: 818 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#Ground-Floor");
  await expect(page.locator(".hall-title")).toHaveText("Ground floor");
  await expect(page.locator("header a[download]")).toHaveAttribute(
    "href",
    "/documents/Sandesh-Kumar.pdf",
  );
  await page.getByLabel("Terminal").click();
  const command = page.getByLabel("Command");
  await command.fill("/experience");
  await command.press("Enter");
  await expect(page.getByRole("log")).toContainText("Tata Steel");
  await command.press("ArrowUp");
  await expect(command).toHaveValue("/experience");
  await command.fill("/clear");
  await command.press("Enter");
  await expect(page.getByRole("log")).toBeEmpty();
  await command.press("Escape");
  for (const name of names.slice(1)) {
    await page.goto("/#" + name.replaceAll(" ", "-"));
    await expect(page.locator("h1")).toHaveText(name);
    const frame = await page.locator(".folio").boundingBox(),
      scene = await page.locator(".scene-photo").boundingBox();
    expect(frame!.y).toBeGreaterThan(scene!.y);
    expect(frame!.y + frame!.height).toBeLessThan(scene!.y + scene!.height);
  }
  await page.goto("/#Trophy-Room");
  await page.getByRole("button", { name: "Smart India Hackathon" }).click();
  await expect(page.locator(".print")).toContainText("Smart India Hackathon");
});
test("album pages and room artwork stay on their surfaces", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#Living-Room");
  await expect(page.locator(".room-caption small")).toHaveCount(0);
  await expect(page.locator(".room-projection")).toHaveCSS(
    "width",
    await page
      .locator(".scene-photo")
      .evaluate((el) => getComputedStyle(el).width),
  );
  await page.getByRole("button", { name: "Open About Me book" }).click();
  await expect(page.locator(".print")).toContainText("Sandesh Kumar");
  for (const employer of ["Tata Steel", "Emesys"]) {
    await page.getByLabel("Next entry").click();
    await expect(page.locator(".print")).toContainText(employer);
  }
  await page.goto("/#Library");
  await expect(page.locator(".inscription")).toBeVisible();
  await expect(page.locator(".scene-photo")).not.toContainText(
    /KIIT|DAV Public School/,
  );
});
test("album spread, phone layout and unbroken timeline dates", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 913, height: 862 });
  await page.goto("/#Memory-Gallery");
  await page.locator(".inscription").click();
  await expect(page.locator(".years b")).toHaveCount(5);
  for (const year of await page.locator(".years b").all()) {
    await expect(year).toHaveCSS("white-space", "nowrap");
  }
  await page.goto("/#Living-Room");
  await page.getByRole("button", { name: "Open About Me book" }).click();
  await expect(page.locator(".mount")).toHaveAttribute("data-portrait", "true");
  await expect(page.locator(".paper")).toHaveCSS("display", "grid");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".paper")).toHaveCSS("display", "flex");
  await page.getByLabel("Next entry").click();
  await expect(page.locator(".print")).toContainText("Tata Steel");
  await expect(page.locator(".turn")).toHaveCSS("opacity", "0");
  expect(
    await page
      .locator(".paper")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
});
