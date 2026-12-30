import { test, expect } from "@playwright/test";
test("independent recruiter view and download", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 790 });
  await page.goto("/resume");
  await expect
    .poll(() => page.evaluate(() => document.body.scrollWidth))
    .toBe(360);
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
test("portrait leads directly to Ginger by wheel, keyboard and touch", async ({
  page,
}) => {
  for (const way of ["wheel", "keyboard", "touch"]) {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Newspaper" })).toBeVisible();
    if (way === "wheel") await page.mouse.wheel(0, 200);
    else if (way === "keyboard") await page.keyboard.press("ArrowDown");
    else {
      await page.setViewportSize({ width: 375, height: 740 });
      await page.locator("main").dispatchEvent("touchstart", {
        touches: [{ identifier: 1, clientY: 400 }],
      });
      await page.locator("main").dispatchEvent("touchend", {
        changedTouches: [{ identifier: 1, clientY: 100 }],
      });
    }
    await expect(page).toHaveURL(/house$/);
    await expect(page.locator(".mast")).toBeVisible();
  }
});
test("edition offers voice playback, riverside portrait and section links", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        speak: (u: SpeechSynthesisUtterance) => (document.title = u.text),
        cancel: () => (document.title = "Stopped"),
      },
    });
  });
  await page.setViewportSize({ width: 360, height: 790 });
  await page.goto("/resume");
  await expect
    .poll(() => page.evaluate(() => document.body.scrollWidth))
    .toBe(360);
  await expect(page.locator("figure img")).toHaveAttribute(
    "src",
    /alternative/,
  );
  await page.getByText(/Listen to the news/).click();
  await expect(page).toHaveTitle(/Welcome to The Sandesh Dispatch/);
  await page.getByText(/Stop reading/).click();
  await expect(page).toHaveTitle("Stopped");
  await page.locator('nav a[href="#projects"]').click();
  await expect(page).toHaveURL(/#projects$/);
});
