// The landing page (v3.0.0): hero, both calls to action, the menu in both languages, the mini
// map, the feature cards, and no sideways scroll (phone project included). The editor page is
// built separately: only its link is checked here.
import { expect, test } from "@playwright/test";

const LANGS = [
  {
    path: "./",
    lang: "en",
    h1: "Plan your Hay Day farm on a map",
    menu: ["Home", "Editor", "Example maps", "How it works", "Usage"],
    editor: /\/editor\/$/,
    maps: /\/levels\/$/,
    features: ["Your own map", "Automatic layout", "Arrange it your way", "Suggestions"],
  },
  {
    path: "hu/",
    lang: "hu",
    h1: "Tervezd meg a Hay Day farmodat térképen",
    menu: ["Főoldal", "Szerkesztő", "Példatérképek", "Hogyan működik", "Használat"],
    editor: /\/hu\/editor\/$/,
    maps: /\/hu\/levels\/$/,
    features: ["Saját térkép", "Automatikus elrendezés", "Rendezd el a magad módján", "Javaslatok"],
  },
];

for (const l of LANGS) {
  test(`landing page (${l.lang})`, async ({ page, isMobile }) => {
    await page.goto(l.path);
    await expect(page.locator("html")).toHaveAttribute("lang", l.lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(l.h1);
    await expect(page.getByTestId("hero").getByRole("img")).toBeVisible();
    await expect(page.getByTestId("cta-editor")).toHaveAttribute("href", l.editor);
    await expect(page.getByTestId("cta-maps")).toHaveAttribute("href", l.maps);
    await expect(page.getByTestId("mini-map").getByRole("img")).toHaveAttribute("src", /\/layouts\/\d+\.svg$/);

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
