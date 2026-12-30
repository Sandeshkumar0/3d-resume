import { test, expect } from "@playwright/test";
test("isolated terminals, keyboard history, cards and responsive layout", async ({
  page,
}) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto("/house");
  const global = page.locator(".mast").getByText("Terminal", { exact: true });
  const input = page.getByLabel("Command");
  const run = async (line: string) => {
    await input.fill("/" + line);
    await input.press("Enter");
  };
  const log = page.getByRole("log");
  const fit = async () => {
    await expect(page.locator("dialog")).toBeVisible();
    const issues = await page.locator("dialog").evaluate((d) => {
      const children = Array.from(
        d.querySelectorAll("header,.output,.sheet,footer,form"),
      );
      return children
        .filter(
          (el, i) =>
            el.scrollWidth > el.clientWidth + 1 ||
            el.getBoundingClientRect().bottom > innerHeight + 1 ||
            (i > 0 &&
              el.getBoundingClientRect().top <
                children[i - 1].getBoundingClientRect().bottom - 1),
        )
        .map((el) => el.tagName + "." + el.className);
    });
    expect(issues).toEqual([]);
  };
  await global.click();
  await run("about");
  for (let i = 0; i < 2; i++) {
    await run("project aerodrive");
    await expect(log).not.toContainText("Maintain vendor records");
    await run("concurrency");
    await expect(log).toContainText("HTTP 409");
    await input.fill("/book");
    await page.getByText("Global", { exact: true }).click();
    await run("project vendorlink");
    await expect(log).not.toContainText("HTTP 409");
    await run("vendors");
    await expect(log).toContainText("Maintain vendor records");
    await page.getByText("View cards").click();
    await expect(page.locator("dialog h2")).toHaveText("VendorLink");
    await page.keyboard.press("Escape");
    await page.locator(".rail button").nth(1).click();
    await page
      .locator(".base div button")
      .filter({ hasText: "About" })
      .click({ timeout: 60000 });
    await expect(page.locator("dialog")).toContainText("Sandesh");
    await page.keyboard.press("Escape");
    await global.click();
    await expect(log).toContainText("Sandesh Kumar");
    await expect(log).not.toContainText("HTTP 409");
  }
  await run("project aerodrive");
  await expect(input).toHaveValue("/book");
  await input.press("ArrowUp");
  await expect(input).toHaveValue("/concurrency");
  await run("exit");
  await run("project reinforcement-learning");
  await run("x".repeat(300));
  for (const width of [
    320, 360, 375, 390, 430, 768, 1024, 1366, 1440, 1920, 667,
  ]) {
    await page.setViewportSize({ width, height: width === 667 ? 320 : 720 });
    await fit();
    await page.getByText("View cards").click();
    await fit();
    await page
      .locator("dialog header")
      .getByText(/Terminal/)
      .click();
  }
  // Browser zoom halves the CSS viewport and re-evaluates media queries.
  await page.setViewportSize({ width: 683, height: 450 });
  await fit();
  await run("clear");
  await expect(log).toBeEmpty();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toHaveCount(0);
  expect(errors).toEqual([]);
});
