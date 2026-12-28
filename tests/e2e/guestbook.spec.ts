import { test, expect } from "@playwright/test";
test("accessible notebook supports preview and keyboard signing", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/house?book");
  await expect(
    page.getByRole("heading", { name: "Leave Your Mark" }),
  ).toBeVisible();
  await page.getByLabel("Sign anonymously").check();
  await page.getByLabel("Your message").fill("A test signature");
  await page.getByRole("button", { name: "Nerd", exact: true }).click();
  await page.getByText("Preview signature").click();
  await expect(page.locator("article").last()).toContainText("Anonymous");
  await page.route("**/api/guestbook", (route) =>
    route.fulfill({
      status: 201,
      json: { status: "PENDING", created_at: new Date().toISOString() },
    }),
  );
  await page.getByText("Sign guestbook").press("Enter");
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
