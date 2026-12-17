// The farm editor (/editor/?id=…), offline on every project: farm profiles sit in IndexedDB,
// the combine result comes from the generated fixture (addInitScript), so no Pyodide runs.
// The map counts come from the fixture itself; the plots from the shared base map.
// Covers the profile picker, plot toggles by click and keyboard (stored, then planned again),
// the loading, empty, error and invalid states, and one axe scan.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import en from "../content/en.json" with { type: "json" };
import hu from "../content/hu.json" with { type: "json" };
import {
  combineCalls,
  COMBINE_FIXTURE,
  EXAMPLE_ID,
  EXAMPLE_PROFILE,
  expectedCounts,
  injectFixture,
  seedProfile,
  storedProfile,
} from "./layout-fixture";

const EDITOR = `editor/?id=${EXAMPLE_ID}`;
const farm = (page: Page) => page.getByTestId("farm-view");

const BASE_MAP = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../data/base_map.json", import.meta.url)), "utf-8"),
) as { expansions: { id: string; section: string; cells: unknown[] }[] };
const DRAWN = BASE_MAP.expansions.filter((e) => e.cells.length > 0);
const UNLOCKED = (EXAMPLE_PROFILE.profile_map as { unlocked: string[] }).unlocked;

async function openEditor(page: Page, path = EDITOR) {
  await injectFixture(page);
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.goto(path);
  await expect(farm(page)).toBeVisible();
}

const plot = (page: Page, id: string) => farm(page).locator(`g[data-plot="${id}"]`);
const unlockedIds = async (page: Page) => ((await storedProfile(page))?.profile_map as { unlocked: string[] }).unlocked;

/** A plot of the map that the example profile has locked / unlocked (not the starting land). */
const lockedPlot = () => DRAWN.find((e) => e.section !== "base" && !UNLOCKED.includes(e.id))!.id;
const unlockedPlot = () => DRAWN.find((e) => e.section !== "base" && UNLOCKED.includes(e.id))!.id;

test("the map matches the fixture and draws every plot of the base map", async ({ page }) => {
  await openEditor(page);
  const n = expectedCounts();
  const view = farm(page);
  await expect(view.locator("g.fv-block[data-block]")).toHaveCount(n.placed);
  await expect(view.locator("polygon.fv-item")).toHaveCount(n.items);
  await expect(view.locator('polygon[data-tile="main-path"]')).toHaveCount(n.main);
  await expect(view.locator('polygon[data-tile="side-path"]')).toHaveCount(n.side);
  await expect(view.locator('polygon[data-tile="decoration"]')).toHaveCount(n.decoration);
  await expect(view.locator('polygon[data-tile="design-zone"]')).toHaveCount(n.designZones);
  await expect(page.getByTestId("block-anchor")).toHaveCount(n.anchors);
  const expected = n.weightedFlowDistance.toLocaleString("en-GB", { maximumFractionDigits: 2 });
  await expect(page.getByTestId("weighted-flow-distance")).toContainText(expected);
  await expect(page.getByTestId("layout-summary")).toContainText(String(COMBINE_FIXTURE.result.layout.blocks.length));

  await expect(view.locator("g[data-plot]")).toHaveCount(DRAWN.length);
  const base = DRAWN.filter((e) => e.section === "base").length;
  const open = DRAWN.filter((e) => e.section === "base" || UNLOCKED.includes(e.id)).length;
  await expect(view.locator('g[data-plot][data-unlocked="true"]')).toHaveCount(open);
  await expect(page.getByTestId("unlocked-count")).toHaveText(String(open));
  // the starting land is drawn but is no switch; every other plot is one
  await expect(view.getByRole("switch")).toHaveCount(DRAWN.length - base);
  await expect(page.getByTestId("plot-legend")).toContainText(en.editor.lockedPlot);
});

test("the map zooms, pans and resets; a block is selected and its details open", async ({ page }) => {
  await openEditor(page);
  const view = farm(page);
  const start = await view.getAttribute("viewBox");
  await page.getByRole("button", { name: en.level.zoomIn }).click();
  const zoomed = await view.getAttribute("viewBox");
  expect(zoomed).not.toBe(start);

  await view.scrollIntoViewIfNeeded();
  const box = (await view.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 20, { steps: 5 });
  await page.mouse.up();
  expect(await view.getAttribute("viewBox")).not.toBe(zoomed);

  await page.getByRole("button", { name: en.level.resetView }).click();
  await expect.poll(() => view.getAttribute("viewBox")).toBe(start);

  // a drag never toggles a plot
  expect(await unlockedIds(page)).toEqual(UNLOCKED);

  const block = view.locator("g.fv-block[data-block]").first();
  await block.locator("polygon.fv-frame").click({ force: true });
  await expect(page.getByTestId("block-details")).toBeVisible();
});

/** Clicks the middle of the plot's first tile rect, after bringing it into view. */
async function clickPlot(page: Page, target: Locator) {
  await target.focus(); // a focused plot is scrolled into the map's view
  await farm(page).scrollIntoViewIfNeeded();
  await target.locator("polygon.fv-plot-fill").first().click({ force: true });
}

test("a click unlocks a locked plot and locks it again: stored, then planned again", async ({ page }) => {
  await openEditor(page);
  const id = lockedPlot();
  const target = plot(page, id);
  await expect(target).toHaveAttribute("aria-checked", "false");
  const before = await combineCalls(page);

  await clickPlot(page, target);
  await expect(target).toHaveAttribute("data-unlocked", "true");
  await expect(target).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => unlockedIds(page)).toContain(id);
  await expect.poll(() => combineCalls(page)).toBeGreaterThan(before);
  await expect(page.getByTestId("editor-message")).toContainText("unlocked and saved");

  // kept over a reload
  await page.reload();
  await expect(plot(page, id)).toHaveAttribute("data-unlocked", "true");

  await clickPlot(page, plot(page, id));
  await expect(plot(page, id)).toHaveAttribute("data-unlocked", "false");
  await expect.poll(() => unlockedIds(page)).toEqual(UNLOCKED);
});

test("two quick toggles in a row are both stored (no lost update)", async ({ page }) => {
  await openEditor(page);
  const [a, b] = DRAWN.filter((e) => e.section !== "base" && !UNLOCKED.includes(e.id)).map((e) => e.id);
  // both key presses in one task: the second starts before the first is saved
  await page.evaluate(
    ([x, y]) => {
      for (const id of [x, y]) {
        const el = document.querySelector(`[data-plot="${id}"]`);
        el?.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      }
    },
    [a, b],
  );
  await expect.poll(() => unlockedIds(page)).toEqual(expect.arrayContaining([...UNLOCKED, a, b]));
  await expect(plot(page, a)).toHaveAttribute("data-unlocked", "true");
  await expect(plot(page, b)).toHaveAttribute("data-unlocked", "true");
});

test("an empty id opens the active profile", async ({ page }) => {
  await openEditor(page, "editor/?id=");
  await expect(page.getByLabel(en.editor.picker)).toHaveValue(EXAMPLE_ID);
});

test("keyboard: Enter locks a focused plot, Space unlocks it; the starting land is not focusable", async ({ page }) => {
  await openEditor(page);
  const id = unlockedPlot();
  const target = plot(page, id);
  await target.focus();
  await expect(target).toBeFocused();
  const before = await combineCalls(page);

  await page.keyboard.press("Enter");
  await expect(target).toHaveAttribute("aria-checked", "false");
  await expect.poll(() => unlockedIds(page)).not.toContain(id);
  await expect.poll(() => combineCalls(page)).toBeGreaterThan(before);
  await expect(page.getByTestId("editor-message")).toContainText("locked and saved");

  await page.keyboard.press(" ");
  await expect(target).toHaveAttribute("aria-checked", "true");
  await expect.poll(() => unlockedIds(page)).toContain(id);

  const base = DRAWN.find((e) => e.section === "base")!.id;
  await expect(plot(page, base)).not.toHaveAttribute("tabindex");
  await expect(plot(page, base)).not.toHaveAttribute("role");
});

test("the picker lists the stored profiles and switches between them", async ({ page }) => {
  await injectFixture(page);
  await seedProfile(page, EXAMPLE_PROFILE, EXAMPLE_ID, 1000);
  await seedProfile(page, { ...EXAMPLE_PROFILE, name: "Second farm" }, "second", 2000);
  // no id: the most recently changed profile, and the id goes into the address
  await page.goto("editor/");
  await expect(page).toHaveURL(/\/editor\/\?id=second$/);
  await expect(page.getByTestId("layout-summary")).toContainText("Second farm");

  const picker = page.getByLabel(en.editor.picker);
  await expect(picker.locator("option")).toHaveCount(2);
  await picker.selectOption(EXAMPLE_ID);
  await expect(page).toHaveURL(new RegExp(`/editor/\\?id=${EXAMPLE_ID}$`));
  await expect(page.getByTestId("layout-summary")).toContainText(String(EXAMPLE_PROFILE.name));
  await expect(page.getByTestId("manage-farms")).toHaveAttribute("href", /\/profiles\/$/);
});

test("no farm profile: the empty state links to the farm profiles page", async ({ page }) => {
  await page.goto("editor/");
  const empty = page.getByTestId("editor-empty");
  await expect(empty).toContainText(en.editor.none);
  await expect(empty.getByRole("link", { name: en.editor.create })).toHaveAttribute("href", /\/profiles\/$/);
  await expect(farm(page)).toHaveCount(0);
});

test("the Hungarian empty state links to the Hungarian farm profiles page", async ({ page }) => {
  await page.goto("hu/editor/");
  const empty = page.getByTestId("editor-empty");
  await expect(empty).toContainText(hu.editor.none);
  await expect(empty.getByRole("link", { name: hu.editor.create })).toHaveAttribute("href", /\/hu\/profiles\/$/);
});

test("an unknown id: the empty state and the picker, nothing is planned", async ({ page }) => {
  await injectFixture(page);
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.goto("editor/?id=does-not-exist");
  await expect(page.getByTestId("editor-empty")).toContainText(en.editor.unknownId);
  await expect(page.getByLabel(en.editor.picker)).toBeVisible();
  await expect(farm(page)).toHaveCount(0);
  expect(await combineCalls(page)).toBe(0);
});

test("loading first, then the map", async ({ page }) => {
  await injectFixture(page);
  await seedProfile(page, EXAMPLE_PROFILE);
  // hold the bounds file back: the editor shows its loading state meanwhile
  let release!: () => void;
  const held = new Promise<void>((ok) => (release = ok));
  await page.route(/\/py\/defaults\.json$/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto(EDITOR);
  await expect(page.getByTestId("editor-loading")).toBeVisible();
  release();
  await expect(farm(page)).toBeVisible();
  await expect(page.getByTestId("editor-loading")).toHaveCount(0);
});

test("no planner (Pyodide and the data files fail to load): the error state", async ({ page }) => {
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.route(/cdn\.jsdelivr\.net\/pyodide\//, (route) => route.abort());
  await page.route(/\/py\/(?!defaults\.json)/, (route) => route.abort());
  await page.goto(EDITOR);
  await expect(page.getByTestId("layout-error")).toBeVisible();
  await expect(page.getByTestId("layout-error")).toContainText("could not be calculated");
  await expect(farm(page)).toHaveCount(0);
});

test("the bounds file fails to load: the editor's error state", async ({ page }) => {
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.route(/\/py\/defaults\.json$/, (route) => route.abort());
  await page.goto(EDITOR);
  await expect(page.getByTestId("editor-error")).toBeVisible();
  await expect(farm(page)).toHaveCount(0);
});

test("an invalid stored profile is not planned; the invalid fields are named", async ({ page }) => {
  await injectFixture(page);
  const broken = structuredClone(EXAMPLE_PROFILE) as { player: Record<string, unknown> };
  broken.player.fields_owned = -5; // below 0 (the input rule of the profile check)
  await seedProfile(page, broken);
  await page.goto(EDITOR);
  const invalid = page.getByTestId("layout-invalid");
  await expect(invalid).toBeVisible();
  await expect(invalid).toContainText(en.farmLayout.invalid);
  await expect(invalid.locator("ul")).toContainText(en.profiles.fields);
  await expect(farm(page)).toHaveCount(0);
  expect(await combineCalls(page)).toBe(0);
});

test("notes about the barn and silo (no longer set on the form) are hidden; other notes show", async ({ page }) => {
  const fixture = structuredClone(COMBINE_FIXTURE) as typeof COMBINE_FIXTURE & { warnings: string[] };
  (fixture.result as unknown as { warnings: string[] }).warnings = [];
  fixture.warnings = [
    "src.config: Player config: barn_capacity is not set; storage limits are unknown",
    "src.config: Player config: silo_capacity is not set; storage limits are unknown",
    "src.planner.quantities: Plan: the owned trees and bushes alone fill 9 silo places per login, more than the 3 planned for production",
    "src.layout.planner: Some other note",
  ];
  await injectFixture(page, fixture);
  await seedProfile(page, EXAMPLE_PROFILE);
  await page.goto(EDITOR);
  const notes = page.getByTestId("layout-notes");
  await expect(notes).toBeVisible();
  await expect(notes.locator("li")).toHaveCount(1);
  await expect(notes.locator("li")).toHaveText("Some other note");
});

test("the editor has no WCAG 2.2 A/AA violation, and its picker is a 44 px target", async ({ page }, info) => {
  test.skip(info.project.name === "tablet", "the phone and desktop projects cover the layouts");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openEditor(page);
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  const box = (await page.getByLabel(en.editor.picker).boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
});
