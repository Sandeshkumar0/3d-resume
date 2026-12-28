import { test, expect } from "@playwright/test";
test("accessible notebook supports preview and keyboard signing", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/guestbook/stats", async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto("/house?book");
  await expect(
    page.getByRole("heading", { name: "Leave Your Mark" }),
  ).toBeVisible();
  await page.getByLabel("Sign anonymously").check();
  await page.getByLabel("Your message").fill("A test signature");
  await page.getByRole("button", { name: "Nerd", exact: true }).click();
  await page.getByText("Preview signature").click();
  await expect(page.locator("article").last()).toContainText("Anonymous");
  await expect(page.locator('button[type="submit"]')).toBeDisabled();
  release();
  await page.route("**/api/guestbook", (route) =>
    route.fulfill({
      status: 201,
      json: { status: "PENDING", created_at: new Date().toISOString() },
    }),
  );
  const sign = page.getByRole("button", { name: "Sign guestbook" });
  await expect(sign).toBeEnabled();
  await sign.press("Enter");
  await expect(page.getByRole("status")).toContainText("awaiting approval");
});
test("guide accepts keyboard control and opens the physical book", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 680, height: 480 });
  await page.goto("/house?book");
  await page.getByText("Menu", { exact: true }).click();
  await page.getByText("Hide cat").click();
  await page.getByText("Show cat").click();
  await page.getByText("Meet Ginger").click();
  await page.getByText("Pet cat").click();
  await page.getByText("Close ×").click();
  await page.getByText("Sign the guestbook").click();
  await expect(page.getByText("Close book")).toBeVisible({ timeout: 90000 });
  await page.getByText("Close book").click();
  await expect(page.getByText("Sign the guestbook")).toBeVisible();
});
