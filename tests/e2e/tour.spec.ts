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
    await page.locator(".mark").first().click();
    if (room === "Rooftop") {
      await expect(page.locator(".scope h2")).toHaveText("The next chapter");
      await page.getByText(/Back to terrace/).click();
      await expect(page.locator(".scope")).toHaveCount(0);
      await page.locator(".mark").nth(1).click();
    }
    await expect(page.locator("dialog h2").first()).toBeVisible();
    if (room === "Engineering Lab") {
      await expect(page.locator("dialog")).toContainText("eUdyaan");
      await page.getByText("REST request", { exact: true }).click();
      await expect(page.locator("dialog")).toContainText("feeds");
    }
    await page.keyboard.press("Escape");
    await page.keyboard.press("ArrowRight");
  }
  await page.getByRole("button", { name: "Floor Plan" }).click();
  await page.getByText(/03 Engineering Lab/).click();
  await page.getByRole("button", { name: "GitHub", exact: true }).click();
  await expect(page.locator("dialog")).toContainText(
    /unavailable|contributions/,
    { timeout: 15000 },
  );
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Terminal" }).click();
  await page.getByLabel("Command").fill("projects");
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
  await expect(page.getByText("LinkedIn ↗").first()).toHaveAttribute(
    "href",
    /linkedin.com/,
  );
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
  await page.getByText(/View objects/).click();
  await page.locator("dialog").getByText("Journey").click();
  await expect(page.locator("dialog")).toContainText("KIIT");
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
  await page.getByRole("button", { name: "Backend", exact: true }).click();
  await page.getByRole("button", { name: "Database", exact: true }).click();
  await expect(page.locator("dialog")).toContainText("refresh the cache");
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
      const mark = page.locator(".mark").first();
      const left = await mark.evaluate((el) => el.style.left);
      await page.mouse.move(1110, 320);
      await expect
        .poll(() => mark.evaluate((el) => el.style.left))
        .not.toBe(left);
      await mark.click();
      await expect(scene).toHaveAttribute("data-focus", "About");
      await page.keyboard.press("Escape");
      await expect(scene).toHaveAttribute("data-focus", "");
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
      .toBeCloseTo((p / 29) * 100, 1);
  };
  await page.screenshot({ path: "test-results/ground.jpg" });
  await move(0.58);
  await expect(page.locator(".beyond i")).toHaveCount(2);
  await page.screenshot({ path: "test-results/doors.jpg" });
  await move(1.2);
  await expect(page.locator("h1")).toHaveText("Living Room");
  await move(3);
  await expect(page.locator(".foyer")).toBeVisible();
  await move(10.3);
  await expect(page.locator(".chapter")).toContainText("Tata Steel");
  await move(12.7);
  await expect(page.locator(".chapter")).toContainText("Smart India");
  await move(17.7);
  await expect(page.locator(".stairwell canvas")).toBeVisible();
  await expect(page.locator(".chapter")).toContainText("Tata Steel");
  await page.waitForTimeout(900);
  await page.screenshot({ path: "test-results/stairs.jpg" });
  await move(18.7);
  await expect(page.locator(".chapter")).toContainText("Emesys");
  await move(20);
  await expect(page.locator(".hall-title")).toContainText("Upper floor");
  await move(27.1);
  await page.getByRole("button", { name: "Future" }).click();
  await expect(page.locator("main")).toHaveAttribute(
    "data-stage",
    "telescope",
    { timeout: 15000 },
  );
  await move(29);
  await expect(page.locator(".scope")).toContainText("distributed systems");
  await page.screenshot({ path: "test-results/telescope.jpg" });
  await move(27.1);
  await expect(page.locator(".scope")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  await move(17.8);
  await page.screenshot({ path: "test-results/phone-stairs.jpg" });
  await move(29);
  await page.screenshot({ path: "test-results/phone-goals.jpg" });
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
