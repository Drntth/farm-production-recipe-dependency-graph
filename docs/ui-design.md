# UI design rules

Interface rules for the web app (`web/`), set in v2.5 and trimmed in v3.0.0 (the site is a map editor and layout planner; plans and login settings left the web). Every page and form follows them; a change of a rule is a decision in [v2-design.md](v2-design.md). Terms (input rule, profile check, concept icon, item drawing, export reminder) are defined in [CONTEXT.md](../CONTEXT.md). Sources are listed at the end; a rule without a source is a project decision.

## Users and devices

| Point     | Rule                                                                                                                                                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Who       | Hay Day players: first the owner, later the public (v3)                                                                                                 |
| Where     | on the phone or the tablet, often while playing; desktop second                                                                                         |
| Input     | touch first; every control also works with a mouse and the keyboard                                                                                     |
| Main jobs | look at an example map; fill in a farm profile (level, buildings, fields) and see its farm view in the editor; lock and unlock plots; a few suggestions |
| Look      | the portfolio stack, the summer farm palette, Fredoka + Nunito (Hungarian headings in Nunito), light and dark theme, English and Hungarian (v2.2)       |

## Input rules

One rule per profile field the form shows: the level, the copies owned per location and the fields owned (v3.0.0). Slots, mastery, beehives, animals, fishing spots, barn and silo and the login window are not on the web; a stored or imported profile keeps them untouched (not shown, not checked on the web; the core validates them when it combines). Empty (`null`) means "level default", never an error.

| Kind         | When                         | Control                                                               |
| ------------ | ---------------------------- | --------------------------------------------------------------------- |
| Dropdown     | 5-10 valid values, all known | `<select>`; first entry "level default (X)" or "recommended" (`null`) |
| Button row   | 2-4 valid values             | one toggle button per value (one radio group), plus "level default"   |
| Whole number | many valid values in a range | `<input type="number" inputmode="numeric">` with `min` and `max`      |

| Field            | Valid values                      | Control      |
| ---------------- | --------------------------------- | ------------ |
| level            | 1 … the highest level in the data | whole number |
| copies (`owned`) | 0 … the level's copy limit        | dropdown     |
| fields owned     | 0 … the level's field count       | whole number |

Bounds come from the data (`level_limits.json`) and the game facts ([production-buildings.md](game-facts/production-buildings.md)), never from a constant in the component. No test depends on the number of levels (the CI builds levels 1, 20 and 40).

## Validation and error messages

- One **profile check** (`web/src/profiles/`) for the form, the import and a stored profile.
- An **invalid value** is never stored and never clamped. The typed text stays in the field.
- When: after the player leaves the field (`change` / blur), not while typing.
- At the field: a red border, `aria-invalid="true"`, and a short message under the field linked with `aria-describedby`. The message says how to fix it.
- At the top of the form: a summary (`role="alert"`) as soon as one field is invalid: "N fields are invalid" and one link per field. A link opens the closed group (`<details>`) and moves the focus to the field.
- Import: a file with an invalid value is refused; the message lists location, field, value and the valid range. Nothing is stored.
- Stored profile with an invalid value (an older version, edited by hand): loaded, the fields marked as above.
- The schema version check stays first; it only checks the file format.
- An empty field is the level default (grey placeholder), except the level: the level must not be empty, it is always a whole number in range.

Message templates (both languages in `web/content/*.json`, same keys):

| Key           | English                        | Hungarian                              |
| ------------- | ------------------------------ | -------------------------------------- |
| `wholeNumber` | Enter a whole number           | Egész számot adj meg                   |
| `range`       | Between {min} and {max}        | {min} és {max} között                  |
| `max`         | At most {max} at level {level} | Legfeljebb {max} a(z) {level}. szinten |
| `min`         | At least {min}                 | Legalább {min}                         |
| `summary`     | {n} fields are invalid         | {n} mező hibás                         |

## Concept icons and legend

- A **concept icon** is a Lucide icon (`@iconify-json/lucide`, already a dev dependency) for an idea, never for a game object.
- In Svelte islands a small `Icon.svelte` takes only the icons used from the icon data; no new package.
- Always icon plus a short visible keyword (1-2 words). The full name is the accessible name; the visible keyword is part of it (Label in Name).
- With a pointer (`@media (hover: hover)`) a tooltip shows the full name and a short explanation. On touch there is no tooltip, so nothing needed is only in a tooltip.
- Each form has a **legend**: a closed `<details>` at the top listing the icons and what an empty field means. It replaces the long hint paragraph.

| Concept               | Lucide icon           |
| --------------------- | --------------------- |
| copies                | `copy`                |
| fields                | `wheat`               |
| export (save to file) | `download`            |
| import                | `upload`              |
| last export           | `hard-drive-download` |
| invalid value         | `circle-alert`        |
| warning, reminder     | `triangle-alert`      |
| loading               | `loader-circle`       |
| more information      | `info`                |

Checked in `@iconify-json/lucide` 1.2.147 (2026-11-23): every name above exists. Lucide has no `silo` and no `barn`; barn and silo are game objects anyway and get item drawings.

## Item drawings

- An **item drawing** is an own-made SVG that looks like the in-game object, so the player recognises it. Never a game screenshot, a game asset or a trace of one (Supercell Fan Content Policy).
- Style: a small 3D object in a slight three-quarter view, light from the top left: front face in the base colour, top face lighter, side face darker (plain hex tones, up to 5 fills). Dark outline `var(--outline, #2a2116)` on both themes (never `--fg`), outer outline about 1.1 at 24 px, inner detail lines about 0.7 (fill contrast where a line would merge), `viewBox="0 0 24 24"`. The drawing must show what the building makes or what the animal or object is; readable at 24 px and 48 px. On the dark theme `ItemDrawing` puts the drawing on a light rounded tile (the SVG stays transparent). Fills are the light-theme palette values as plain hex, not `var()`: the dark theme's `--sky` and `--grass` are near-black and would break the drawings.
- Files: `web/src/assets/items/<id>.svg`, named by the data `id` (the fishing spot, a profile field and no location, is `fishing_spot.svg`); written by hand, no embedded raster, no text.
- Where a drawing is missing: a neutral **placeholder drawing** and the game item name.
- On the farm view (`FarmView`, every map of the site) every placed copy (fields included) and every fixed farm object stands as a **farm model** on its block-coloured tile; locked plots stay faint; block names sit on a rounded tag in the block colour (width estimated from the text, so it also renders without script). An item without a model falls back to its item drawing, flat on the tile.

## Farm models

- A **farm model** is an own-made isometric 3D drawing of a farm item on its footprint, built in code (`web/src/components/farm-models/`), never game art. Cute and soft: buildings look like buildings and show what they make (machines, goods, signs), animals stand complete (four legs, both ears) in a fenced pen with a shelter, trees and bushes carry their fruit, fixed objects are generic (house, truck, boat, boards).
- Projection: tile `(x, y, z)` to model pixels `((x − y)·32, (x + y)·16 − z·32)`, light from the top left; parts are drawn back to front. `kit.ts` holds the primitives (boxes, roofs, walls, cylinders, fences), `figures.ts` the animals, `emblems.ts` and `props.ts` goods and props, `models.ts` the buildings and the registry (`modelFor(id, w, d)`, `modelSvg(id)`), `orchard.ts` trees, bushes and the field, `fixtures.ts` the fixed objects of the base map.
- On the map one `<g>` per location and footprint sits in the defs of the model layer; each copy is a `<use>` scaled by 1/32, sorted by the centre of its footprint across all blocks (a simple order: a long thin footprint beside a much bigger one can rarely overlap it the wrong way). Strokes scale with the zoom (`vector-effect: none`); the layer takes no pointer events, so hovering and clicking reach the block tiles under it.
- Model markup is inlined many times on one page: no `id`, no `url(#…)` (checked by `models.test.ts`, together with a model for every farm location and fixed object).
- `ItemDrawing` ("My farms") shows `modelSvg(id)` when the id has a model, else the item drawing.
- Tests: every drawing is valid SVG with the 24 × 24 viewBox; a missing one falls back to the placeholder.

First round (v2.5): what the farm profile form shows up to level 40, plus barn, silo and fishing spot (28):

| Unlock level  | Drawings                                                                                                                      |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1-10          | `chicken_coop`, `field`, `feed_mill`, `bakery`, `cow_pasture`, `dairy`, `sugar_mill`, `popcorn_pot`, `bbq_grill`, `pig_pen`   |
| 11-25         | `pie_oven`, `sheep_pasture`, `loom`, `sewing_machine`, `cake_oven`, `smelter`, `lamb_pasture`                                 |
| 26-40         | `juice_press`, `ice_cream_maker`, `doner_kebab_stand`, `goat_yard`, `jam_maker`, `jeweler`, `beehive_tree`, `honey_extractor` |
| storage, lake | `barn`, `silo`, `fishing_spot`                                                                                                |

Missing after v2.5: every other building, shelter, tree and bush, and all goods. They are added later, a few at a time; the list is the data minus `web/src/assets/items/`.

## Suggestion panel

- One `<details>` (`SuggestionPanel.astro`) under the farm view of an example map, **closed by default**; the browser opens and closes it, also with the keyboard, no script needed.
- The summary is one row, at least 44 px tall: a concept icon (`lightbulb`), the title, a short hint and a chevron.
- Opened: three small cards from the level's precomputed `combined.schedule` (the level defaults, nothing is computed in the browser): logins per day with the first and last login time, the last login time, and up to 3 items to start at the last login.
- A note says that the full planning (production plan, login plan) is in the command line.
- No separate plan page: `/levels/N/plan/` redirects to `/levels/N/` through small redirect pages (`pages/levels/[level]/plan.astro`, `pages/hu/levels/[level]/plan.astro`, `Astro.redirect` with the base; the `redirects` option of `astro.config.mjs` drops the base).

## Landing page, menu and map editor

- Menu: Home, Editor, Example maps, How it works, Usage. The editor is not on the home page.
- Home is a landing page: a screenshot of the site's own editor as the hero (light and dark, desktop and phone crop, webp, switched by `html.dark`), a still preview of an example level drawn by `FarmView` (`preview`: the unlocked area at its initial view, no controls, no script; below `lg` the labels give way to a colour legend), four feature cards (map, layout, manual arrangement, suggestions) and two calls to action (`/editor/`, `/levels/`). Never a game screenshot or asset.
- The hero screenshots in `web/src/assets/hero/` are generated offline from the example profile: `cd web && npm run build && npm run hero:screenshots`. Regenerate them when the editor's look changes.
- `/levels/` lists the example maps; a level page is the map only: header, farm view, block list, the collapsed suggestion panel and a back link to `/levels/`.
- Editor (`/editor/?id=<profile id>`, `/hu/editor/`): a profile picker and the farm view of the profile (the combined plan, computed in the worker on the base map and the profile's unlocked plots). `/profiles/layout/?id=` redirects here.
- **Plots are switches** (`role="switch"`, `aria-checked`): Tab moves between them, Enter or Space toggles, a click toggles when it is not on a block. A **locked plot is drawn hatched** and the map has a legend (locked, unlocked), so the state never rests on colour alone. Base plots cannot be locked.
- A toggle saves `profile_map.unlocked` in IndexedDB at once and recomputes the layout; the state is announced in a `role="status"` line.

## Language

- Every text of the site is in English and Hungarian (`web/content/en.json`, `hu.json`, same keys).
- **Game item names** stay English on every page: the game has no Hungarian language ([farm.md](game-facts/farm.md)), so a Hungarian name would not match the game.
- `tests/language.spec.ts` checks that no English UI string is left on a `/hu/` page; game item names come from the data, not from `en.json`, so they do not trip it.

## Data safety

Farm profiles live in the browser (IndexedDB). The browser may delete them; only an exported file survives everything.

| Browser                            | What happens to stored data                                                                                                                                                                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Safari, every iOS browser (WebKit) | script-written storage (IndexedDB too) is deleted after 7 days of Safari use without a visit to the site (since iOS 13.4 / Safari 13.1); home-screen web apps: probably exempt (unverified)                         |
| Safari 17+                         | `persist()` is granted by heuristics (for example a home-screen web app), without a prompt; whether a grant lifts the 7-day rule: unverified                                                                        |
| Chromium (Chrome, Brave Android)   | best-effort data is evicted under storage pressure, least recently used first; `persist()` is granted without a prompt by engagement, install, bookmark or notification permission; a persisted site is not evicted |
| Brave                              | "forget me when I close this site" (Forgetful Browsing; Shred in newer Android versions, unverified) deletes IndexedDB when the site is closed                                                                      |
| Firefox                            | `persist()` asks the user; a persisted site is not evicted                                                                                                                                                          |

Rules:

- `navigator.storage.persist()` is called once, after the first save (a player action); the result is kept silently.
- Every farm profile shows its **last export** ("Saved to a file 3 days ago" / "never").
- **Export reminder**: a notice (not a dialog) on the profile when it changed since the last export and that export is older than 7 days or missing; one button exports. The 7 days follow the Safari rule; it is a rule, not a setting.
- The export date is kept in IndexedDB beside the profile, not in the profile file (the file format and its schema version stay as they are).
- The Usage page names the export as the backup and the home-screen install on iOS as a help.

## Accessibility

Target: WCAG 2.2 level AA.

| Rule                                                                                       | Basis                     | Checked by                                        |
| ------------------------------------------------------------------------------------------ | ------------------------- | ------------------------------------------------- |
| Text contrast 4.5:1 (large text 3:1), both themes                                          | 1.4.3 (AA)                | axe                                               |
| Borders of controls, focus ring, icons that carry meaning 3:1                              | 1.4.11 (AA)               | axe (partly), review                              |
| Main controls (buttons, dropdowns, button rows, links in the menu) at least 44 × 44 CSS px | 2.5.5 (AAA), project rule | own Playwright test (phone)                       |
| Every other target at least 24 × 24 CSS px or spaced                                       | 2.5.8 (AA)                | own Playwright test (phone)                       |
| Every input has a visible label; the accessible name contains it                           | 3.3.2 (A), 2.5.3 (A)      | axe                                               |
| Errors named in text at the field, with how to fix them                                    | 3.3.1 (A), 3.3.3 (AA)     | Playwright (validation tests)                     |
| Text at 200% without loss; no sideways scroll at 320 CSS px                                | 1.4.4 (AA), 1.4.10 (AA)   | `profiles.spec.ts` (130%, 160%, 360 px), extended |
| Everything works with the keyboard; the focus is visible                                   | 2.1.1 (A), 2.4.7 (AA)     | review, axe (partly)                              |
| Motion off with `prefers-reduced-motion` (fade-ins, farm view transitions)                 | 2.3.3 (AAA), project rule | own Playwright test                               |

Automated check: `@axe-core/playwright` (dev dependency, exact version) on every page, phone and desktop, both languages and both themes, with the WCAG 2.0 / 2.1 / 2.2 A and AA tags. A finding fails the test; an exception is listed in the test with its reason.

## Pages

| Rule                                                                                                              | Checked by                |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------- |
| One short intro (at most 2 sentences) per page; longer explanations in a closed section or on the Usage page      | review (checklist below)  |
| Every view that loads data (editor, My farms) has an empty, a loading and an error state                          | Playwright, `route.abort` |
| Icons with keywords instead of sentences where a concept repeats (cards, form fields)                             | review                    |
| Usage page: the web app first (example maps, editor, My farms, export as the backup), the CLI in a closed section | review                    |
| No sideways scroll on phone, tablet and desktop, at 130% and 160% text                                            | Playwright                |

Review checklist for a changed page:

- [ ] The intro has at most 2 sentences; nothing needed is only in a tooltip.
- [ ] Repeated concepts use their concept icon and keyword; game objects their item drawing or the placeholder.
- [ ] Empty, loading and error states exist and have both languages.
- [ ] The Playwright projects (desktop, mobile, tablet) and the axe check pass in both languages and themes.

## Settled points

- Dropdown or not (2026-11-23): Baymard finds dropdowns a poor choice under 5 or over 10 options and bewildering over 20. So the fields owned are a whole number with a range, and copies stay dropdowns (at most 10 values). Logins, fishing spots, beehives, mastery stars and slots left the web form in v3.0.0.
- Touch targets: the 44 px rule rests on WCAG 2.5.5; Material Design 3 (48 dp) and Apple HIG (44 pt) are often cited with the same size but were not read in the research. Not needed further: the rule is set.
- Safari: whether a home-screen web app or a granted `persist()` lifts the 7-day deletion has no primary source. Not needed further: the export reminder treats every browser as if it may delete the data.
- Fishing spot drawing: `fishing_spot.svg` (no location `id`; the profile field is `fishing_spots_unlocked`).
- Animals icon: `paw-print`.
- Beehives icon (2026-11-26): `hexagon` (a honeycomb cell); Lucide has no bee or beehive icon.

## Sources

Read 2026-11-23.

- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>; Target Size (Minimum): <https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html>
- GOV.UK Design System, error summary: <https://design-system.service.gov.uk/components/error-summary/>; select: <https://design-system.service.gov.uk/components/select/>
- Baymard, drop-down usability: <https://baymard.com/blog/drop-down-usability>
- Nielsen Norman Group, errors in forms: <https://www.nngroup.com/articles/errors-forms-design-guidelines/>; tooltips: <https://www.nngroup.com/articles/tooltip-guidelines/>
- WebKit, full third-party cookie blocking and more (7-day cap, 2020-03-24): <https://webkit.org/blog/10218/>; updates to storage policy (2023-08-10): <https://webkit.org/blog/14403/updates-to-storage-policy/>
- MDN, storage quotas and eviction criteria: <https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria>
- web.dev, persistent storage: <https://web.dev/articles/persistent-storage>
- Brave, forgetful browsing (2023-05-11): <https://brave.com/privacy-updates/25-forgetful-browsing/>
