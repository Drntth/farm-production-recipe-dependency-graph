// What the pages do when a script fails to load (route.abort). The level list and example map pages read
// their data at build time (no runtime fetch), so there is no loading or empty state to show:
// a failed island script must leave the content and the plain links working. The My farms
// page's states (loading, error) are tested with its own spec (profiles.spec.ts).
import { expect, type Page, test } from "@playwright/test";

async function firstLevelHref(page: Page): Promise<string> {
  await page.goto("levels/");
  const href = await page.getByTestId("level-card").first().getAttribute("href");
  expect(href).toBeTruthy();
  return href!;
}

test.describe("pages whose island script fails to load", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name === "tablet", "the phone and desktop projects cover the layouts");
  });

  test("level page: the farm view script fails, the figures and the suggestion panel stay", async ({ page }) => {
    await page.route(/\/_astro\/FarmView\.[^/]+\.js$/, (route) => route.abort());
    const href = await firstLevelHref(page);
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByTestId("key-figures")).toBeVisible();
    await expect(page.getByTestId("tabs")).toHaveCount(0);
    const panel = page.getByTestId("suggestions");
    await panel.locator("summary").click();
    await expect(panel.getByTestId("suggestion-cards")).toBeVisible();
  });

  test("level page: the level picker script fails, the previous and next links still navigate", async ({ page }) => {
    await page.route(/\/_astro\/LevelPicker\.[^/]+\.js$/, (route) => route.abort());
    const href = await firstLevelHref(page);
    await page.goto(href);
    await expect(page.getByTestId("next-level")).toBeVisible();
    await page.getByTestId("next-level").click();
    await expect(page).toHaveURL(/\/levels\/\d+\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("example map without any script: the suggestion panel opens and closes natively", async ({ page }) => {
    await page.route(/\/_astro\/[^/]+\.js$/, (route) => route.abort());
    const href = await firstLevelHref(page);
    await page.goto(href);
    const panel = page.getByTestId("suggestions");
    await expect(panel).not.toHaveAttribute("open", "");
    await panel.locator("summary").click();
    await expect(panel).toHaveAttribute("open", "");
    await expect(panel.getByTestId("suggest-logins")).toHaveText(/^\d/);
    await panel.locator("summary").press("Enter");
    await expect(panel).not.toHaveAttribute("open", "");
  });
});
