# Changelog

One entry per version. The version is kept in `pyproject.toml`; the details of each milestone are in [docs/roadmap.md](docs/roadmap.md). Versions before 1.0.0 have no git tag.

## [Unreleased]

## [3.0.3] - 2026-12-18

- Fix: My farms no longer drops an imported file picked before the level limits have loaded (a slow network); the import waits for them.
- CI: the Pages `live-check` job generates the test fixtures first (`python -m src web-files`); without them no live test ran.

## [3.0.2] - 2026-12-18

- Web: the home hero is a screenshot of the site's own editor (light and dark theme, phone crop) instead of a drawing; `npm run hero:screenshots` regenerates it offline.
- Web: the farm view (home, editor, example maps) draws every placed item and fixed farm object as the site's own small 3D model (`web/src/components/farm-models/`: buildings that show what they make, animals in pens with shelters, trees and bushes with their fruit, generic fixed objects; no game art), back to front in one layer; block names sit on coloured tags. "My farms" shows the same model as the item picture.
- Web: the home mini map is the farm view's still preview (only the unlocked area, readable block names, a colour legend on narrow screens, no script) instead of the raw isometric `layouts/N.svg`.

## [3.0.1] - 2026-12-18

- Data: wiki data refreshed for game version 1.74 (`known_game_version` 1.74); no number changed; display names follow the wiki (capitals, Döner, plural goods titles).
- Fix: stable ids after wiki renames: the normalizer drops accents (`doner_kebab_stand`, not `d_ner_kebab_stand`) and maps plural page titles to the old singular ids (`ID_ALIASES`).
- Data: `caff_latte` / `caff_mocha` are now `caffe_latte` / `caffe_mocha` (the accent of Caffè is dropped instead of cut).
- Docs: game update 1.74 in `docs/game-updates.md`; game facts rechecked (crops for coins, tree wilting, the 2026 expansion plots and their costs, plot unlock by adjacency, Fishing Skill, the new mastery perks); new open gaps in `docs/wiki-gaps.md`.

## [3.0.0] - 2026-12-17

- Direction change (v3.0.0): the project becomes a farm map editor and layout planner (about 80 % editor, 20 % suggestions); the v2.6 layout view is folded into v3.0.0; v3.1 automatic layout, v3.2 manual arranger, v3.3 plot recommendation, v3.4 relocation / templates / offline; the old v3.0 / v4.0 become v4.0 / v5.0; decisions in `docs/v2-design.md`.
- Web (removed): the plan tab of the level pages (`/levels/N/plan/` redirects to `/levels/N/` through small redirect pages that keep the base), the plan section and Calculate button of My farms and the worker's `plan` message; the farm profile form keeps only name, level, `fields_owned` and `locations.*.owned` (the profile check lost its unused `step` rule and message). Fields of old profiles that the form no longer shows stay untouched in the stored and exported JSON, are not shown or checked on the web and are validated by the core when it combines. `plan_farm_profile` stays in Python and the CLI.
- Web: level pages are example maps (header, farm view, block list, a closed suggestion panel, back link to `/levels/`); new `/levels/` lists them.
- Web: suggestion panel (`SuggestionPanel.astro`): one closed `<details>` with a 44 px summary under the map and three cards from the level's precomputed schedule (logins per day with the first and last login time, the last login time, up to 3 items to start at the last login); a note says the full planning is in the CLI.
- Web: the home page is a landing page (own SVG illustration, a static mini map of an example level, four feature cards, calls to action to `/editor/` and `/levels/`); menu: Home, Editor, Example maps, How it works, Usage.
- Web: map editor (`/editor/?id=<profile id>`, `/hu/editor/`): profile picker and the farm view of the profile (combine in the worker); plots are switches (Tab, Enter / Space, click when not on a block), locked plots are hatched with a legend, base plots cannot be locked; a toggle saves `profile_map.unlocked` in IndexedDB and recomputes; quick toggles run one after another, so none is lost; an empty `?id=` opens the active profile. `/profiles/layout/?id=` redirects to the editor.
- Web: `web/src/editor/core.ts`, the helpers the web needs from the CORE block of `tools/farm_map_editor.html`; `core.test.ts` runs that block on the same inputs (every base map plot included) and fails when they differ.
- Web: the farm view shows each block's anchor on its card (level pages too) and, with a design layer, a legend of the path and decoration tiles.
- Web: a farm profile made on the site starts with the design layer on (paths in the editor's farm view); stored and imported profiles keep their design settings.
- Core: `combine_farm_profile` in `src/api/browser.py` (the worker's layout entry: base map from the data bundle merged with the profile map, background ignored, no block images); `map_view` / `tile_rects` moved to `src/layout/map_view.py`.
- `python -m src web-files` also writes the offline test result of the example farm profile (`--fixture-dir`, default `web/tests/fixtures/generated/`, git-ignored); the Pyodide smoke test compares the combined plan with native CPython too.
- Docs: `docs/modules.md` code block closes before "Entry points without file IO".

## [2.5.0] - 2026-11-26

- Web: the farm profile form validates every value (whole numbers, ranges, steps, the level's copy and field limits): invalid values are marked, listed with links, not stored and block Calculate; an import with invalid values is refused with the list; a stored invalid profile loads with its fields marked. Dropdowns and button rows where the input rules name them; the limits come from `python -m src web-files` (`defaults.json` schema 2: `limits` per level, `animal_capacity`, `max_slots`).
- Web: the farm profile form has concept icons with a visible keyword, a closed legend (icons and empty fields) (beehives: `hexagon`, Lucide has no bee icon) and own-made item drawings on the location cards and the barn, silo and fishing spot fields (a light tile on the dark theme; the cards keep one column of full-width fields and one row of value buttons on a phone).
- Web: data safety on My farms: each farm profile shows its last export (kept beside the profile in IndexedDB, not in the file) and an export reminder with its own export button when the profile changed since an export older than 7 days or was never exported; `navigator.storage.persist()` is asked once and its result kept silently.
- Web: the Usage page starts with the web app (level pages, My farms, export as the backup, iOS Home Screen help); the command line is in a closed section.
- Web: main controls (buttons, fields, navigation pills, farm block titles, icon buttons) are at least 44 CSS px.
- Fix: the language switch's accessible name contains its visible code; level key figures use valid definition-list markup; Usage code blocks scroll with the keyboard.
- Tests: accessibility checks with axe (`@axe-core/playwright` 4.14.0, WCAG 2.2 A/AA) on every page, both languages and themes (`web/tests/a11y.spec.ts`); touch targets (44 CSS px), reduced motion and failing scripts (`web/tests/states.spec.ts`).
- Tests: validation tests in Playwright (desktop, phone, tablet, English and Hungarian), unit tests for the check module (`web/src/profiles/check.test.ts`).
- Docs: interface rules for v2.5 in `docs/ui-design.md` (input rules, validation and error messages, concept icons and legend, item drawings, language, export reminder, accessibility and its tests); new terms in `CONTEXT.md`; Hungarian game item names decided against (the game has no Hungarian).

## [2.4.0] - 2026-11-23

- Docs: `AGENTS.md` is shorter for coding agents. The code map, the conventions and the full command list moved to `docs/code-map.md`, `docs/conventions.md` and `docs/cli.md` (quick list); the index in `docs/README.md` lists them.
- Web: "My farms" page (`/profiles/`, `/hu/profiles/`): farm profiles kept in the browser (IndexedDB, `navigator.storage.persist()`), several side by side, JSON export and import (the farm profile file of `python -m src farm-profile`); a form that follows the level, empty fields = level default, the daily login window.
- Web: the plan of a farm profile in the browser: the Python core in Pyodide in a module Web Worker, loaded on the first calculation only; plan view like the level plan page, the planner's notes, the time it took, an out-of-date mark after an edit.
- `python -m src web-files`: `core.zip`, data bundle and level defaults for the browser planner (`web/public/py/`, git-ignored); `src/api/browser.py` (`plan_farm_profile`, `level_defaults`). `./serve-web.sh` and the Pages build run it.
- Fix: a section many screens tall (the level grid with every level on a phone) stayed blank while scrolled; it now fades in as soon as its top is in view.
- Fix: `./serve-web.sh --host` listened on every address and printed the VPN one; it now listens only on the LAN / Wi-Fi address (not localhost, not a VPN tunnel) and prints it.
- Fix: the farm profile form fits a phone and a tablet: one card per location instead of a wide table, full-width inputs, numeric keypad; the grey placeholders say who gives the value ("planner sets", "not set" = no limit, a number = level default) and the hint explains them.
- Fix: the first calculation showed the same number as load time and plan time; the Pyodide load (worker start to ready) and the planning are now timed apart.
- Fix: the planner's notes stayed English on the Hungarian page; the known notes (storage not set, values above the level limit, silo filled by trees) are shown in the page language (`web/src/profiles/warnings.ts`), an unknown one stays English.
- Fix: a level picked on the home page before its picker script loaded (a slow phone) opened level 1; the picker now reads the select itself.
- Tests: automated checks instead of the manual phone check: large text (130%, 160%), no English UI text on the Hungarian pages, a level picked before the script loads, an emulated mobile timing (`npm run test:perf`, `test-results/perf.json`), every Playwright test against the live site (`npm run test:live`, `SITE_URL`) with a build check (`version.json` holds the commit).
- CI: the Pages workflow's `live-check` job runs the live-site tests and the mobile timing after each deploy (`continue-on-error`, the timing in the run summary).
- Tests: Playwright tablet project (Galaxy Tab S4) next to mobile and desktop; the profile form and the plan are checked for sideways scrolling.
- Docs: v2.5 gets own-made drawings of buildings, animals, trees, bushes and goods (never game screenshots or assets); the interface sub-versions are done when the live-site tests pass, a real phone only for what no test covers; the owner's phone measurement is in `v2-design.md`.
- Docs: roadmap gets v2.5 (UI/UX design: interface rules, dropdowns and validation, icons, accessibility, a Usage page for the web app, data safety); layout view and the later sub-versions shift by one (v2.6-v2.10); offline gets the data / core update for stored profiles.
- CI: `pyodide-smoke` job (the core in Pyodide under Node vs. native CPython); Vitest unit tests for the web profile code (`npm test`).

## [2.3.0] - 2026-11-09

- Planner: `production.login_window` (`start`, `end`, `logins`; default 07:00-23:00, `logins` suggested) replaces `login_interval`; the logins are spread over the window with one long night gap, the plan uses the exact gaps, and `schedule.json` gives the login times, the day and night gap and the long items to start at the last login. The suggestion stays at up to 8 logins a day. Planner settings schema 2 (an old interval that divides the day becomes the same logins round the clock, otherwise it is dropped with a warning).
- Recommendations: schema 2 (`logins_per_day` and `login_times` instead of the interval) and `map.json` (the base map for the farm view).
- Web: layout and plan on separate pages (`/levels/N/`, `/levels/N/plan/`); the level switch stays on the open tab; a short plan summary on the layout page.
- Web: interactive farm view (Svelte): pan and zoom by mouse, touch, buttons and keys; blocks and their cards highlight each other; a selected block is zoomed to and gets a detail panel; a still map without JavaScript, the SVG as a download.
- Web: the plan page starts with the summary and login times; the login actions are grouped by building and collapsed.
- Web: sections fade in on scroll, not under reduced motion or without JavaScript.
- Web: Prettier with the Astro and Svelte plugins (`npm run format`, `npm run format:check`).

## [2.2.0] - 2026-11-09

- Site design after the portfolio site: Tailwind CSS v4, astro-icon, self-hosted Fredoka and Nunito; a sky blue → grass green background; sticky header with a language switch and a dark mode toggle, footer with a link to the portfolio site; wide screens use the full width (90rem container, justified text).
- Design fixes: "summer farm" palette (leaf green, barn red, gold), name "Farm layout & production" (hu "Farmelrendezés és termelés"), barn logo and favicon; menu Levels, How it works, Usage with a hamburger card grid on small screens; level cards on the home page; level pages with key figures, a ‹ N › switch, block cards, login step cards and a next-level card; game and planner version as footer badges.
- New pages "How it works" and "Usage" in both languages.
- Two languages: English at the root, Hungarian under `/hu/` (UI strings in `web/content/<lang>.json`; game item names stay English).
- `./serve-web.sh --host`: the site is reachable from the local network too (a phone on the same Wi-Fi).
- Playwright starts `astro preview` in the foreground under a coding agent too.

## [2.1.0] - 2026-11-06

- Level recommendations: `python -m src recommend` writes the combined plan of every level (1-100) with level defaults on section `base` to `output/recommendations/` (`level_N.json`, `level_N.svg`, `index.json`, with `schema_version`); blocks that do not fit are listed in `blocks_not_placed`.
- Static site in `web/` (Astro, TypeScript, Svelte): a home page with every level and one page per level (plan, login steps, layout); Fan Content Policy notice and data attribution in the footer; Playwright tests on mobile and desktop.
- `./serve-web.sh`: builds the site and serves it locally in the browser (Ctrl+C stops).
- CI: a `web` job (recommendations for three levels, type check, build, Playwright); `pages.yml` deploys the site to GitHub Pages after a green CI run on `main`.

## [2.0.1] - 2026-11-06

- Map editor reads and writes the split map: `data/base_map.json` and `config/profile_map.json` open together (or a one-file map, which it splits) and save as two files identical to `migrate-map`; only a changed geometry is cropped, together with the profile map. It no longer writes the one-file map.
- Fix: a map opened in the editor without its screenshot kept the image size on save (it wrote 0).

## [2.0.0] - 2026-11-06

- Core API (`src/api`): plan, layout, combined plan and relocation plan as entry points without file IO (dict or data bundle in, `{"result", "files"}` out); every CLI calls them and its outputs are byte-identical to v1.6.3.
- Farm map split into the base map (`data/base_map.json`, committed) and the profile map (`config/profile_map.json`); `python -m src migrate-map` splits a one-file map, which the tools still read with a warning. The map editor keeps the one-file format until v2.0.1.
- Farm profile: `python -m src farm-profile` puts the player profile, profile map, settings and templates of one farm into one JSON; every tool and `all` take `--farm-profile`.
- `schema_version` on every input file (player, map, settings, templates, farm profile, data bundle) with tested migrations (`src/schema.py`); a newer version is an error.
- Data bundle: `python -m src bundle` writes `output/data_bundle.json`; `load_data` and the Core API read it.

## [1.6.3] - 2026-11-06

- v2+ plan: `docs/v2-design.md` (web app architecture, Pyodide measurements, base map / profile map split, decisions) and the v2.0-v4.0 sub-versions with done criteria in `docs/roadmap.md`; `CONTEXT.md` gained the planned v2 terms.
- README: the game data in `data/` (overrides included) is CC BY-SA 3.0 like the Hay Day Wiki, the code stays MIT; the Supercell Fan Content Policy notice is in the disclaimer.
- `docs/game-facts/farm.md`: per-plot unlock cost ranges and totals of every expansion section from the wiki.

## [1.6.2] - 2026-11-03

- Docs reorganized: a short README; the tool details moved to `docs/tools/` (layout planner, production planner, combiner, relocation, map editor); new `docs/cli.md` (every option), `docs/settings.md`, `docs/data-model.md`, `docs/graph-model.md`, `docs/modules.md` (entry points without file IO), `docs/development.md` and `docs/roadmap.md`; `docs/README.md` indexes them all.
- Docs corrected against the code: barn and silo are whole entities in the overrides and go into `current`, never `fixed`; `design.json` is one flat object; the layout groups blocks with the anchor method; schedule, capacity, relocation and combined JSON keys listed; `CONTEXT.md` gained the layout, graph and production terms.
- Fix: the GraphML export keeps `max_in_barn` and `description`.
- Fix: with `strategy: all` the layout summary log describes the main `layout`, not the last fixed-strategy run.
- Stale docstrings updated (graph type, edge merge, proximity propagation, fixed items, template example); the unused `main()` in `src/__init__.py` removed.
- `pyproject.toml` version follows the tags again (it stayed at 1.6.0 in 1.6.1).

## [1.6.1] - 2026-10-29

- `docs/architecture.md`: Mermaid diagrams of the package dependencies and the data flow; `tests/test_architecture.py` checks the package diagram against the real imports.

## [1.6.0] - 2026-10-28

- Data for every wiki level (game 1.73): the scraper has no level cap by default, field grants of "1 field" are read, new tree, peanut bush and squirrel house footprints are estimates in `data/overrides/`.
- The scraper no longer reads the player profile: `--player-config` is removed, use `--level N` to cut off.
- Squirrel house and peanut bush: peanuts per pair of squirrels into the silo, peanut bush recommendations, a support relation in the layout.
- Fact checker: number words count, derived steps are skipped; the game fact rows were re-checked.
- Combined report: weighted flow distance; the `item_gap: 1` fallback on the measured farm is explained (not enough land).
- Polish: one override log line per file, crop names in the combined block table, stale layout outputs removed.

## [1.5.0] - 2026-10-28

- Design templates: `config/templates/<name>.json` (buildings and decoration tiles, one committed example), assigned to blocks in `templates` of `config/design.json`.
- Mode `reserve` keeps the template area free in the block frame; mode `arrange` places its buildings at their template positions and packs the rest of the block around them (copies not owned become reserved space).
- Templates are dropped with a warning when the blocks do not fit (after `item_gap`, before the reserve); `layout.json` / `combined.json` list each block's template and `templates_dropped`; the SVG and the editor overlay draw them.
- Map editor step 9 "Templates": cut a template out of the farm map or mark one on another design's calibrated screenshot, then download or reopen it.

## [1.4.0] - 2026-10-28

- Path network: the main path reaches the key buildings and the Storage block first, side paths join every other block to the nearest point of the network.
- `main_path_width` (1 or 2): a second lane on the main path, narrowed to 1 tile where it does not fit; the report counts the narrowed tiles.
- New `path_style` `stepped` (staircase along the straight line) and `main_path_style` for mixed styles.
- Design figures: main and side path tiles apart; the main path is drawn darker in the SVG; `layout.json` lists `main_paths`.

## [1.3.0] - 2026-10-28

- Current farm: a `current` list in the farm map (placed copies of movable farm items, fields / trees / bushes as counts), measured in the new map editor step 8 with the ids and sizes of the loaded layout; the Layout Planner ignores it.
- `fixed` holds only buildings the game never moves: barn and silo and the `movable` flag left it; old farm maps fail with a clear error (the editor moves a measured barn / silo into `current` on load).
- `python -m src relocate [--layout PATH]`: keep / store / place lists from the current farm to `combined.json` (else `layout.json`), reserved space, surplus and missing copies, a note when a new layout slot is simpler; `output/relocation.md` / `.json`.

## [1.2.0] - 2026-10-28

- Map editor step 7 "Layout overlay": loads `output/layout.json` or `output/combined.json` and draws block frames, items, paths and the decoration band as a switchable `layout` layer (view only).
- A warning instead of any shift when the layout was planned on a map of another size or without a farm map.

## [1.1.0] - 2026-10-28

- Python 3.14 required (`requires-python = ">=3.14"`).
- `pyproject.toml` with the project metadata, the version and the ruff settings; installation stays with `requirements*.txt`.
- `pytest` moved to `requirements-dev.txt`.
- GitHub Actions CI: `pytest`, `ruff check` and `ruff format --check` on Python 3.14 with Node, on every push and pull request.
- This changelog; git tags from v1.0.0 on.

## [1.0.0] - 2026-10-15

- Unified CLI `python -m src <command>` with `all`; settings only in `config/design.json` and `config/planner.json`.
- Design options (path style, item gap, design zones), block images, game fact checker (`check-facts`).
- Profile wizard, level-default profile examples, user guide.

## [0.9.0] - 2026-10-14

- Combiner: farm layout sized by the production plan, `flow` block order, lookahead reserves, one combined report.

## [0.8.0] - 2026-10-14

- Design layer: paths between blocks and key buildings, decoration band.
- Town and fishing lake layouts (later dropped: only the farm is laid out).

## [0.7.0] - 2026-10-14

- Production Planner: profile defaults, mastery, capacity model, linear-program quantities, recommendations, login schedule.

## [0.6.0] - 2026-10-09

- Standalone Layout Planner for the farm: named blocks, isometric SVG grid, fixed and rotatable items, support relations.
- Farm map editor and measured farm map with plots and zones; Storage block; animal feeding recipes.

## [0.5.0] - 2026-10-05

- Data foundation: footprints, production and growth times, level limits, data overrides, player profile schema, game knowledge docs.

## [0.4.0] - 2026-10-05

- Player config with level and mastery system, no hard-coded level, scraper `meta.json`, data for level 56.

## [0.3.0] - 2026-08-05

- Weighted graph, production-block detection, centrality and path analysis, JSON / CSV / GraphML export, wiki scraper.
