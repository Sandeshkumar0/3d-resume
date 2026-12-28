import { test, expect } from "@playwright/test";
test("accessible notebook supports preview and keyboard signing", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/house");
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
  await page.getByText("Hide cat").click();
  await page.getByText("Show cat").click();
  await page.getByText("Pet cat").click();
  await page.getByText("Open guestbook").click();
  await expect(page.getByText("Close book")).toBeVisible({ timeout: 90000 });
  await page.getByText("Close book").click();
  await expect(page.getByText("Open guestbook")).toBeVisible();
});
test("knock, follow, read and travel independently", async ({ page }) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 700, height: 520 });
  await page.goto("/house");
  await page.getByText("Knock to enter").click();
  await expect(page.getByText("Welcome to my world.")).toBeVisible({
    timeout: 70000,
  });
  await page.locator("summary").click();
  await expect(page.locator("article").first()).toContainText("Sandesh Kumar");
  await page.getByLabel("Guide me to").selectOption("3");
  await expect(page.locator("summary")).toContainText("Projects", {
    timeout: 40000,
  });
  await page.getByText("Explore Projects").click();
  await expect(page.locator("h1")).toHaveText("Engineering Lab");
});
test("porch discoveries persist and framed milestones work by keyboard", async ({
  page,
}) => {
  test.setTimeout(120000);
  await page.setViewportSize({ width: 790, height: 600 });
  await page.goto("/house");
  for (const name of ["Yarn ball", "Cardboard box", "Food bowl"])
    await page.getByRole("button", { name }).press("Enter");
  await expect(page.getByRole("status")).toContainText("Ginger’s friend");
  await page.reload();
  await expect(page.getByRole("status")).toContainText("Ginger’s friend");
  await page.getByText("Knock to enter").click();
  await page.getByLabel("Guide me to").selectOption("6");
  const frame = page.getByRole("button", { name: "Smart India Hackathon" });
  await expect(frame).toBeVisible({ timeout: 90000 });
  await frame.press("Enter");
  await expect(page.locator(".honorCard")).toContainText("850+");
  await page.getByText("Next frame").click();
  await expect(page.locator(".honorCard")).toContainText("street plays");
  await page.keyboard.press("Escape");
  await expect(frame).toBeVisible();
});
