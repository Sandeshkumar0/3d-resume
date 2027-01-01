import { test, expect } from "@playwright/test";

test("Ubuntu portfolio shell supports files, completion and return to tour", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/house");
  await page.locator(".mast").getByText("Terminal", { exact: true }).click();
  const input = page.getByLabel("Command");
  const log = page.getByRole("log");
  await expect(page.locator("dialog header")).toContainText("Ubuntu");
  await input.fill("ls");
  await input.press("Enter");
  await expect(log).toContainText("about.txt");
  await input.fill("cat about.txt");
  await input.press("Enter");
  await expect(log).toContainText("Sandesh Kumar");
  await input.fill("who");
  await input.press("Tab");
  await expect(input).toHaveValue("whoami");
  await input.press("Enter");
  await expect(log).toContainText("visitor");
  await input.fill("sudo reboot");
  await input.press("Enter");
  await expect(log).toContainText("Command not found");
  await page.screenshot({ path: "outputs/ubuntu-terminal.png" });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("dialog")).toBeVisible();
  expect(
    await page
      .locator("dialog")
      .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
  ).toBe(true);
  await page.screenshot({ path: "outputs/ubuntu-mobile.png" });
  await page.getByRole("button", { name: "Close terminal" }).click();
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole("button", { name: "About me", exact: true }).click();
  await expect(page.locator(".base")).toContainText("About me", {
    timeout: 60000,
  });
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page
    .getByRole("button", { name: "Open Ubuntu terminal" })
    .waitFor({ timeout: 60000 });
  await page.screenshot({ path: "outputs/ubuntu-desk.png" });
  await page.getByRole("button", { name: "Open Ubuntu terminal" }).click();
  await expect(page.locator("dialog header")).toContainText("Ubuntu");
  await page.getByRole("button", { name: "Close terminal" }).click();
  await page.getByRole("button", { name: "Continue to Projects" }).click();
  await expect(page.locator(".base")).toContainText("eUdyaan", {
    timeout: 60000,
  });
});
