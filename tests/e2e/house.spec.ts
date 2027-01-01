import { test, expect } from "@playwright/test";
import { projects } from "../../src/data/resume";
test.describe.configure({ timeout: 180000 });
test("enter, discover, reverse and open awards by keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 790, height: 600 });
  await page.goto("/house");
  const meet = async () => {
    await page.getByText("Menu", { exact: true }).click();
    await page.getByText(/Lightweight mode/).click();
    await page.getByText("Meet Ginger").click();
  };
  await meet();
  for (const name of ["Yarn ball", "Cardboard box", "Food bowl"])
    await page.getByRole("button", { name }).press("Enter");
  await expect(page.getByRole("status")).toContainText("Ginger’s friend");
  await page.reload();
  await meet();
  await expect(page.getByRole("status")).toContainText("Ginger’s friend");
  await page.getByText("Close ×").click();
  await expect(page.getByText(/Scroll to follow/)).toHaveCount(0);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .locator(".base div button")
    .filter({ hasText: "About me" })
    .click({ timeout: 60000 });
  await expect(page.locator("dialog")).toContainText("Sandesh", {
    timeout: 30000,
  });
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Achievements", exact: true }).click();
  const frame = page.getByRole("button", { name: "Smart India Hackathon" });
  await frame.press("Enter", { timeout: 90000 });
  await expect(page.locator("dialog")).toContainText("850+");
  await page.getByText(/Next frame/).click();
  await expect(page.locator("dialog")).toContainText("street plays");
  await page.keyboard.press("Escape");
  await expect(frame).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".base")).toContainText("Experience", {
    timeout: 30000,
  });
});
test("click every model and restore the scroll position after Back or Escape", async ({
  page,
}) => {
  // Each project loads a scene and exercises its cards and browser history.
  test.setTimeout(60000 + projects.length * 45000);
  await page.setViewportSize({ width: 800, height: 540 });
  await page.goto("/house");
  await page.locator("canvas").waitFor();
  await page.getByText("Menu", { exact: true }).click();
  await page.getByText(/Lightweight mode/).click();
  await page.getByText(/Skip transitions/).click();
  await page.getByText("Close ×").click();
  await page.getByRole("button", { name: "Projects", exact: true }).click();
  const y = () => page.locator(".journey").evaluate((el) => el.scrollTop);
  for (const [i, p] of projects.entries()) {
    if (i)
      await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page.locator(".base")).toContainText(p.title, {
      timeout: 45000,
    });
    const pos = await y();
    await expect(async () => {
      if (!(await page.locator("dialog").count()))
        await page.mouse.click(400, 270);
      await expect(page.locator("dialog h2")).toHaveText(p.title, {
        timeout: 1100,
      });
    }).toPass({ timeout: 18000 });
    await page.locator(".paperStack h2").click();
    await expect(page.locator("dialog h2")).toHaveText("The problem");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("dialog")).toContainText(p.body);
    if (i === 0) await page.goBack();
    else await page.keyboard.press("Escape");
    await expect(page.locator("dialog")).toHaveCount(0);
    expect(await y()).toBe(pos);
  }
});
test("motion preference goes directly to the quick portfolio", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/house");
  await expect(page).toHaveURL(/\/resume$/);
});
test.describe("touch", () => {
  test.use({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  test("lite mode and return from study", async ({ page }) => {
    await page.goto("/house");
    await page.getByText("Menu", { exact: true }).tap();
    await page.getByText(/Lightweight mode/).tap();
    await page.getByText("Projects", { exact: true }).tap();
    await page
      .locator(".base button")
      .filter({ hasText: "eUdyaan" })
      .tap({ timeout: 60000 });
    await page.locator(".paperStack h2").tap();
    await expect(page.locator("dialog")).toContainText("The problem");
    await page
      .locator("dialog header")
      .getByText(/Terminal/)
      .tap();
    await page.getByLabel("Command").fill("/display Hello Ginger");
    await page.getByLabel("Command").press("Enter");
    await expect(page.getByRole("log")).toContainText(
      /On the poster.*Hello Ginger/,
    );
    await page.getByText("View cards").tap();
    await page.getByText(/Next project/).tap();
    await expect(page.locator("dialog h2")).toHaveText(projects[1].title);
    await page.getByText(/Return to tour/).tap();
    await expect(page.locator("dialog")).toHaveCount(0);
  });
});
