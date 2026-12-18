// Not a test: makes the home page hero, screenshots of the site's own editor (no game art),
// with the committed example profile and the offline combine fixture (no Pyodide), in the
// light and the dark theme, on a desktop and a phone. Run it after a visible change of the
// editor and commit the four images: npm run hero:screenshots (needs a fresh build).
import { fileURLToPath } from "node:url";
import { expect, test } from "@playwright/test";
import { EXAMPLE_ID, EXAMPLE_PROFILE, injectFixture, seedProfile } from "./layout-fixture";

const OUT = fileURLToPath(new URL("../src/assets/hero/", import.meta.url));

test.skip(!process.env.HERO, "writes images: npm run hero:screenshots");

for (const theme of ["light", "dark"] as const) {
  test(`hero screenshot of the editor (${theme})`, async ({ page }, info) => {
    test.skip(info.project.name === "tablet", "a desktop and a phone image are enough");
    await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
    await injectFixture(page);
    await seedProfile(page, EXAMPLE_PROFILE);
    await page.goto(`editor/?id=${EXAMPLE_ID}`);
    const view = page.getByTestId("farm-view");
    await expect(view).toBeVisible();
    await expect(view.locator("g.fv-block").first()).toBeVisible();
    await expect(page.locator("html")).toHaveClass(theme === "dark" ? /dark/ : /^(?!.*dark)/);
    // closer than the initial view, so the block names do not overlap: the names keep their
    // screen size, so the narrow phone box needs two more steps than the desktop
    const zoomIn = page.getByTestId("farm-controls").getByRole("button").first();
    for (let step = 0; step < (info.project.name === "mobile" ? 3 : 1); step++) {
      const before = await view.getAttribute("viewBox");
      await zoomIn.click();
      await expect(view).not.toHaveAttribute("viewBox", before!);
    }
    // the picture cannot be used: no zoom buttons in it
    await page.getByTestId("farm-controls").evaluate((el) => (el.style.visibility = "hidden"));
    // no hover or focus highlight in the picture
    await page.mouse.move(0, 0);
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.locator(".farm-box").screenshot({ path: `${OUT}editor-${theme}-${info.project.name}.png` });
  });
}
