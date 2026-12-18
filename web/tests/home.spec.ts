// The landing page (v3.0.0): hero, both calls to action, the menu in both languages, the mini
// map, the feature cards, and no sideways scroll (phone project included). The editor page is
// built separately: only its link is checked here. The hero is a screenshot of the
// editor (one per theme) and the mini map is the farm view's static preview, without its script.
import { expect, test } from "@playwright/test";
import en from "../content/en.json" with { type: "json" };
import hu from "../content/hu.json" with { type: "json" };

const LANGS = [
  {
    path: "./",
    lang: "en",
    h1: "Plan your Hay Day farm on a map",
    menu: ["Home", "Editor", "Example maps", "How it works", "Usage"],
    editor: /\/editor\/$/,
    maps: /\/levels\/$/,
    heroAlt: en.home.heroAlt,
    features: ["Your own map", "Automatic layout", "Arrange it your way", "Suggestions"],
  },
  {
    path: "hu/",
    lang: "hu",
    h1: "Tervezd meg a Hay Day farmodat térképen",
    menu: ["Főoldal", "Szerkesztő", "Példatérképek", "Hogyan működik", "Használat"],
    editor: /\/hu\/editor\/$/,
    maps: /\/hu\/levels\/$/,
    heroAlt: hu.home.heroAlt,
    features: ["Saját térkép", "Automatikus elrendezés", "Rendezd el a magad módján", "Javaslatok"],
  },
];

for (const l of LANGS) {
  test(`landing page (${l.lang})`, async ({ page, isMobile }) => {
    await page.goto(l.path);
    await expect(page.locator("html")).toHaveAttribute("lang", l.lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(l.h1);
    const shot = page.getByTestId("hero").getByRole("img");
    await expect(shot).toHaveCount(1); // the other theme's screenshot is hidden
    await expect(shot).toBeVisible();
    await expect(shot).toHaveAttribute("alt", l.heroAlt);
    await expect(shot).toHaveAttribute("src", /\.webp$/);
    await expect(page.getByTestId("cta-editor")).toHaveAttribute("href", l.editor);
    await expect(page.getByTestId("cta-maps")).toHaveAttribute("href", l.maps);
    const mini = page.getByTestId("mini-map");
    await expect(mini.getByTestId("farm-view")).toBeVisible();
    await expect(mini.locator("img")).toHaveCount(0);

    const cards = page.getByTestId("feature-card");
    await expect(cards).toHaveCount(4);
    for (const [i, title] of l.features.entries()) await expect(cards.nth(i)).toContainText(title);

    // menu: on a phone behind the hamburger
    if (isMobile) await page.locator("#menu-toggle").click();
    const nav = isMobile ? page.locator("#mobile-menu") : page.locator("nav ul.nav-pill");
    for (const name of l.menu) await expect(nav.getByRole("link", { name })).toBeVisible();
    await expect(nav.getByRole("link", { name: l.menu[0] })).toHaveAttribute("aria-current", "page");
    await expect(nav.getByRole("link", { name: l.menu[2] })).toHaveAttribute("href", l.maps);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`example maps page (${l.lang})`, async ({ page }) => {
    await page.goto(l.path + "levels/");
    await expect(page.getByTestId("level-card").first()).toBeVisible();
    await expect(page.getByTestId("level-card").first()).not.toContainText(/login|belépés/i);
  });
}

test("the mini map is the farm view's preview: blocks with readable names, no controls, no script", async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on("request", (r) => {
    if (r.resourceType() === "script") scripts.push(r.url());
  });
  await page.goto("./");
  const mini = page.getByTestId("mini-map");
  const view = mini.getByTestId("farm-view");
  await expect(view).toHaveAttribute("role", "img");
  await expect(view).toHaveAttribute("aria-label", /\d+/);
  expect(await view.locator("g.fv-block").count()).toBeGreaterThan(0);
  // only the map: no block cards, no hint, no zoom buttons, not focusable
  await expect(mini.getByTestId("blocks")).toHaveCount(0);
  await expect(mini.getByTestId("farm-controls")).toHaveCount(0);
  await expect(mini.locator("[tabindex]")).toHaveCount(0);
  expect(scripts.filter((u) => /FarmView/.test(u))).toEqual([]);
  // block names: on the map at least 11 px high; below 1024 px they would be too small, so a
  // colour legend under the map names the blocks instead (phone and tablet)
  const blocks = await view.locator("g.fv-block").count();
  const legend = mini.getByTestId("preview-legend");
  if (page.viewportSize()!.width < 1024) {
    await expect(view.locator("text.fv-label").first()).toBeHidden();
    await expect(legend).toBeVisible();
    await expect(legend.getByRole("listitem")).toHaveCount(blocks);
  } else {
    await expect(legend).toBeHidden();
    const heights = await view
      .locator("text.fv-label")
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    expect(heights.length).toBe(blocks);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(11);
    // every name fits on its tag (the tag width is estimated from the text length)
    const fits = await view.locator("g.fv-tag").evaluateAll((tags) =>
      tags.map((g) => {
        const box = g.querySelector("rect")!.getBoundingClientRect();
        const text = g.querySelector("text")!.getBoundingClientRect();
        return text.left >= box.left && text.right <= box.right;
      }),
    );
    expect(fits).not.toContain(false);
  }
});

test("every placed item and fixed object stands on the map as the site's own model", async ({ page }) => {
  await page.goto("./");
  const view = page.getByTestId("mini-map").getByTestId("farm-view");
  const items = await view.locator("polygon.fv-item:not(.fv-reserved)").count();
  const fixed = await view.locator("polygon.fv-fixed").count();
  expect(items).toBeGreaterThan(0);
  expect(fixed).toBeGreaterThan(0);
  // one model per placed copy (fields included) and per fixed object; no flat fallback drawing
  await expect(view.locator("use.fv-model")).toHaveCount(items + fixed);
  await expect(view.locator("use.fv-icon")).toHaveCount(0);
  // every model points at a model of the same map (no broken reference)
  const missing = await view.evaluate((svg) =>
    [...svg.querySelectorAll("use.fv-model")]
      .map((u) => u.getAttribute("href")!)
      .filter((href) => !svg.querySelector(`g[id="${CSS.escape(href.slice(1))}"]`)),
  );
  expect(missing).toEqual([]);
});

test("the hero screenshot follows the theme", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("./");
  const shot = page.getByTestId("hero").getByRole("img");
  await expect(shot).toHaveAttribute("src", /light/);
  await page.locator("#theme-toggle").click();
  await expect(shot).toHaveAttribute("src", /dark/);
});
