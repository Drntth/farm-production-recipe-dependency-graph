// The layout view of a farm profile (/profiles/layout/?id=…), offline on every project: the
// example profile sits in IndexedDB, the combine result comes from the generated fixture
// (addInitScript), so no Pyodide runs. The counts come from the fixture itself (D4 "matches").
// The error and invalid states run without the fixture or with an invalid stored profile.
import { expect, type Page, test } from "@playwright/test";
import en from "../content/en.json" with { type: "json" };
import {
  COMBINE_FIXTURE,
  EXAMPLE_ID,
  EXAMPLE_PROFILE,
  expectedCounts,
  injectFixture,
  seedProfile,
} from "./layout-fixture";

const LAYOUT = `profiles/layout/?id=${EXAMPLE_ID}`;
const farm = (page: Page) => page.getByTestId("farm-view");

async function openLayout(page: Page) {
  await injectFixture(page);
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.goto(LAYOUT);
  await expect(farm(page)).toBeVisible();
}

test("the map matches the fixture: blocks, items, paths, decorations, flow distance", async ({ page }) => {
  await openLayout(page);
  const n = expectedCounts();
  const view = farm(page);
  await expect(view.locator("g.fv-block[data-block]")).toHaveCount(n.placed);
  await expect(view.locator("polygon.fv-item")).toHaveCount(n.items);
  await expect(view.locator('polygon[data-tile="main-path"]')).toHaveCount(n.main);
  await expect(view.locator('polygon[data-tile="side-path"]')).toHaveCount(n.side);
  await expect(view.locator('polygon[data-tile="decoration"]')).toHaveCount(n.decoration);
  await expect(view.locator('polygon[data-tile="design-zone"]')).toHaveCount(n.designZones);
  await expect(page.getByTestId("block-anchor")).toHaveCount(n.anchors);
  // one number with at most 2 fraction digits, in the page locale (en-GB here)
  const expected = n.weightedFlowDistance.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  await expect(page.getByTestId("weighted-flow-distance")).toContainText(expected);
  await expect(page.getByTestId("layout-summary")).toContainText(String(COMBINE_FIXTURE.result.layout.blocks.length));
});

test("the map zooms, pans and resets; a block is selected and its details open", async ({ page }) => {
  await openLayout(page);
  const view = farm(page);
  // zoom and pan first: selecting a block zooms to it (FarmView zoomTo)
  const start = await view.getAttribute("viewBox");
  await page.getByRole("button", { name: en.level.zoomIn }).click();
  const zoomed = await view.getAttribute("viewBox");
  expect(zoomed).not.toBe(start);

  await view.scrollIntoViewIfNeeded(); // the drag must start inside the viewport
  const box = (await view.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 20, { steps: 5 });
  await page.mouse.up();
  const panned = await view.getAttribute("viewBox");
  expect(panned).not.toBe(zoomed);

  await page.getByRole("button", { name: en.level.resetView }).click();
  await expect.poll(() => view.getAttribute("viewBox")).toBe(start);

  const block = view.locator("g.fv-block[data-block]").first();
  await block.locator("polygon.fv-frame").click({ force: true });
  await expect(page.getByTestId("block-details")).toBeVisible();
});

test("no id: the empty state names the way back", async ({ page }) => {
  await page.goto("profiles/layout/");
  await expect(page.getByTestId("layout-empty")).toContainText(en.farmLayout.noId);
  await expect(page.getByTestId("layout-empty").getByRole("link", { name: en.farmLayout.back })).toHaveAttribute(
    "href",
    /\/profiles\/$/,
  );
  await expect(farm(page)).toHaveCount(0);
});

test("an unknown id: the empty state, nothing is planned", async ({ page }) => {
  await injectFixture(page);
  await page.goto("./");
  await page.goto("profiles/layout/?id=does-not-exist");
  await expect(page.getByTestId("layout-empty")).toContainText(en.farmLayout.unknownId);
  await expect(farm(page)).toHaveCount(0);
});

test("no planner (Pyodide and the data files fail to load): the error state", async ({ page }) => {
  // no fixture: the combine goes to the worker, and the worker's downloads are cut
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.route(/cdn\.jsdelivr\.net\/pyodide\//, (route) => route.abort());
  await page.route(/\/py\//, (route) => route.abort());
  await page.goto(LAYOUT);
  await expect(page.getByTestId("layout-error")).toBeVisible();
  await expect(page.getByTestId("layout-error")).toContainText("could not be calculated");
  await expect(page.getByTestId("layout-error").getByRole("link", { name: en.farmLayout.back })).toBeVisible();
  await expect(farm(page)).toHaveCount(0);
});

test("an invalid stored profile is not planned; the invalid fields are named", async ({ page }) => {
  await injectFixture(page);
  // a barn capacity below the allowed 50 (the input rule of the profile check)
  const broken = structuredClone(EXAMPLE_PROFILE) as { player: Record<string, unknown> };
  broken.player.barn_capacity = 7;
  await seedProfile(page, broken);
  await page.goto(LAYOUT);
  const invalid = page.getByTestId("layout-invalid");
  await expect(invalid).toBeVisible();
  await expect(invalid).toContainText(en.farmLayout.invalid);
  await expect(invalid.locator("ul")).toContainText(`${en.profiles.barn}: Between 50 and 1500`);
  await expect(farm(page)).toHaveCount(0);
});

test("My farms links each profile to its layout; the link is a 44 px target on the phone", async ({ page }, info) => {
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.goto("profiles/");
  const link = page.getByTestId("layout-links").getByRole("link", { name: /Layout of/ });
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute("href", /\/profiles\/layout\/\?id=example$/);
  if (info.project.name === "mobile") {
    const box = (await link.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});
