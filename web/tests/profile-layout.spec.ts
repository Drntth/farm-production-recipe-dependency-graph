// The old layout view address (/profiles/layout/?id=…, v2.6) moved into the editor (v3.0):
// it forwards to /editor/ with the same query, in both languages. The editor itself is
// tested in editor.spec.ts.
import { expect, test } from "@playwright/test";
import en from "../content/en.json" with { type: "json" };
import { EXAMPLE_ID, EXAMPLE_PROFILE, injectFixture, seedProfile } from "./layout-fixture";

for (const prefix of ["", "hu/"]) {
  test(`${prefix || "en/"}profiles/layout/?id= forwards to the editor with the id`, async ({ page }) => {
    await injectFixture(page);
    await seedProfile(page, EXAMPLE_PROFILE);
    await page.goto(`${prefix}profiles/layout/?id=${EXAMPLE_ID}`);
    await expect(page).toHaveURL(new RegExp(`/${prefix}editor/\\?id=${EXAMPLE_ID}$`));
    await expect(page.getByTestId("farm-view")).toBeVisible();
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the old address links to the editor", async ({ page }) => {
    await page.goto(`profiles/layout/?id=${EXAMPLE_ID}`);
    const moved = page.getByTestId("layout-moved");
    await expect(moved).toContainText(en.farmLayout.moved);
    await expect(moved.getByRole("link", { name: en.farmLayout.openEditor })).toHaveAttribute("href", /\/editor\/$/);
  });
});
