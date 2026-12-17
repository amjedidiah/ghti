import { describeViolations, expect, test } from "./support/fixtures";

// Step 3.5: admins edit the public text in /admin/content; saving shows it on
// the public pages at once, and clearing it brings the placeholder back.
// Uses office hours (GHTI's real hours, from a migration) and puts them back.

const HOURS = "Monday to Friday, 9am to 4pm (test)";

test("an admin changes the office hours, clears them, then restores them", async ({
  pageAs,
  page,
  makeAxeBuilder,
}) => {
  const admin = await pageAs("admin");
  await admin.goto("/admin/content");
  expect(describeViolations(await makeAxeBuilder(admin).analyze())).toEqual([]);

  // The text GHTI has already sent is there to edit.
  await expect(admin.getByLabel("Mission statement")).toHaveValue(/To equip leaders/);

  const hours = admin.getByLabel("Office hours");
  const form = admin.locator("form").filter({ has: hours });
  const original = await hours.inputValue();
  expect(original).not.toBe("");
  await hours.fill(HOURS);
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("status")).toContainText("Saved");

  await page.goto("/contact");
  await expect(page.getByText(HOURS)).toBeVisible();

  await hours.fill("");
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("status")).toContainText("Cleared");

  await page.goto("/contact");
  await expect(page.getByText(HOURS)).toHaveCount(0);
  await expect(page.getByText(/Waiting for GHTI:.*office hours/)).toBeVisible();

  await hours.fill(original);
  await form.getByRole("button", { name: "Save" }).click();
  await expect(form.getByRole("status")).toContainText("Saved");
  await page.goto("/contact");
  await expect(page.getByText(original)).toBeVisible();
});

test("GHTI's About text and team show from the database", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Why choose GHTI" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Our team" })).toBeVisible();
  await expect(page.getByText("Provost", { exact: true })).toBeVisible();
  // The provost's photo is served by the site (public/team/), so it loads fast.
  const photo = page.getByRole("listitem").filter({ hasText: "Provost" }).getByRole("img");
  await photo.scrollIntoViewIfNeeded();
  await expect(photo).toHaveJSProperty("complete", true);
  expect(await photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText(/Waiting for GHTI/)).toHaveCount(0);
});

test("the mission GHTI sent shows on the home page from the database", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText(/To equip leaders with relevant training/)).toBeVisible();
});
