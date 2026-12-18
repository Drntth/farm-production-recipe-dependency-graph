# Roadmap

Milestones with their items. Changes per released version: [CHANGELOG.md](../CHANGELOG.md).

**Current status:** v3.0 is released as v3.0.0 (410 tests, 215 Vitest and 237 Playwright checks passing): the direction change: the web is a farm map editor and layout planner (landing page, editor skeleton with plot unlock, example maps, one collapsed suggestion panel); the plan page, the login sections and the Pyodide plan left the web. v2.5 is released as v2.5.0: the web app follows `docs/ui-design.md`: the farm profile form accepts only valid values (dropdowns, button rows, a linked error summary, refused imports), concept icons with a legend, own-made item drawings, a web-first Usage page, the last export and an export reminder on each profile, and an axe check (WCAG 2.2 A/AA) on every page. v2.4 is released as v2.4.0: the "My farms" page keeps farm profiles in the browser (IndexedDB, JSON export and import) and plans them with the unchanged Python core in Pyodide; the form fits a phone and a tablet, the planner's notes follow the page language, and live-site tests run after each deploy. v2.3 is released as v2.3.0: the level page is the farm layout in an interactive farm view (pan and zoom, blocks and cards highlight each other, a detail panel), the plan has its own page with the summary first and the login actions per building collapsed, the planner spreads the logins over a daily login window (default 07:00-23:00, one long night gap), and sections fade in on scroll. v2.2 is released as v2.2.0: the site follows the portfolio design with its own summer farm palette and barn logo, has English and Hungarian pages, a menu (Levels, How it works, Usage) and card grids on the home and level pages. v2.0 (Core API and data model): the tools run through entry points without file IO, the farm map is split into the base map and a profile map, a farm profile holds one farm in one file, the input files carry `schema_version`, and `python -m src bundle` writes the data bundle. v2.0.1: the map editor reads and writes the base map and the profile map. v2.1 (static site and level recommendations) is done: `python -m src recommend` precomputes levels 1-100 and the site in `web/` shows them (377 tests). Direction change (decided 2026-12-15): the site had drifted toward production and login planning; it becomes a farm map editor and layout planner (about 80%), with a small suggestion panel (logins, a few task tips) as the supplement (about 20%). The v2.6 layout view of a farm profile is folded into v3.0. Direction review (2026-12-18): the own farm without screenshots comes first, see below. Next: **v3.1** (own farm without screenshots), see below and [v2-design.md](v2-design.md).  
Current data set (every wiki level, up to 126): 86 locations (19 tree / bush kinds incl. the nectar and peanut bush, the squirrel house), 418 resources, 354 recipes, 228 fields over 150 levels, 80 building / shelter copies. At level 56: 48 locations (8 tree / bush kinds incl. the nectar bush, 2 storage: barn and silo, 6 fixed, 5 on the fishing lake), 167 resources, 135 recipes (incl. 9 animal feeding recipes), 84 fields over 28 levels, 52 building / shelter copies. Every raw good has a growth time, every recipe has a base time (and a 3-star time where mastery applies), and every movable location has a footprint.  
The Layout Planner (`python -m src.layout`) arranges 15 named blocks for level 56 (including the Storage block with the barn and silo) on the unlocked plots of the measured farm.  
The Production Planner (`python -m src.planner`) suggests the logins per day in the player's login window and writes the quantities, recommendations and actions per login to `output/schedule.json` / `schedule.md`.  
The design layer adds paths and a decoration band (126 path tiles on the measured farm: 86 main path, 40 side paths; the riverboat reached at its connection point). Only the farm is laid out; the town and the fishing lake are not planned.  
The Combiner (`python -m src.combiner`) sizes the 15 blocks by the plan and places them upstream first (16 % reserve on the measured farm) in `output/combined.*`.  
Values the wiki lacks (tree / bush yield per harvest, honeycomb and peanut rates, footprints above level 56, Workbench bonuses) are accepted estimates or player measurements collected in [docs/wiki-gaps.md](wiki-gaps.md); they refine the plans but do not block the roadmap.  
The relocation plan (`python -m src relocate`) compares the current farm measured in the map editor with the combined plan and lists what stays, what to store and where to place every item.  
Next step: v3.1. Changes per version: [CHANGELOG.md](../CHANGELOG.md).

## v0.3 - Graph and block analysis (done)

- [x] Weighted multi-level proximity
- [x] Production-block detection
- [x] Centrality and path analysis
- [x] JSON / CSV / GraphML exporters
- [x] Wiki scraper (locations, resources, recipes)

## v0.4 - Re-foundation (done)

- [x] Player config (`config/player.json`) with level and mastery system; `--level` on every CLI
- [x] No hard-coded player level; level-independent quality tests
- [x] Scraper runnable as `python -m src.scraper`; writes `data/meta.json`
- [x] Data re-scraped for level 56
- [x] Separated architecture: Layout and Production as independent tools, Combiner optional
- [x] Game update checklist

## v0.5 - Data foundation (done)

- [x] Review the relevant wiki pages (production buildings, animal shelters, goods, experience levels, barn, silo, town, fishing lake)
- [x] `footprint_width` / `footprint_height` and `area` on locations; `animal_capacity` on shelters
- [x] `growth_time_seconds`, `production_time_seconds` and `production_time_3star_seconds` filled by the scraper
- [x] `level_limits.json`: field grants per level and building / shelter copies with unlock levels
- [x] Barn / silo capacity moved to the player config (upgraded with supplies, not level-gated)
- [x] `data/overrides/` merged by the loader (`null` = not filled in yet); footprints measured in the game
- [x] Fruit trees and bushes as separate locations per kind, plus goods-less ones (nectar bush) from the wiki category; `movable` flag for fixed buildings
- [x] Player profile analysis ([docs/player-profile.md](player-profile.md)) and schema (`PlayerConfig.locations`), validated against the data
- [x] `rotatable` flag for non-square footprints
- [x] Scraper tests with saved HTML fixtures
- [x] Game knowledge collected in [docs/](README.md): game facts by category, game updates, data sources, player profile

## v0.6 - Standalone Layout Planner (farm) (done)

- [x] Support relations outside the production graph: nectar bushes near the beehive tree (the wiki says distance slows the bees)
- [x] Fixed buildings (`movable: false`) kept in place; only movable items are arranged
- [x] Non-square items placed in both orientations when `rotatable` is true, otherwise only as stored
- [x] Usable farm area: free space and the fixed non-production buildings (farmhouse, barn, silo, …; see [docs/game-facts/farm.md](game-facts/farm.md)), measured by the player in `config/farm_map.json`
- [x] Named production blocks (Dairy block, Bakery block, Feed mill block, …) with footprints
- [x] Expansion-friendly placement heuristics (reserve space for later unlocks): reserved copies plus a configurable free margin per block
- [x] Simple graphical layout (SVG with coloured block frames and labels), without production data
- [x] Always draw the isometric tile grid, with every item's footprint, because the game's Layout Edit Mode shows none
- [x] Textual layout description: block list, recommended neighbourhoods and relative order
- [x] Animal feeding recipes scraped from the Goods List (feed mill → shelters in the graph); lobster / duck needs mapped to the lobster / duck trap
- [x] Dedicated fields per block, shared out by crop demand (optional shared pool)
- [x] Farm map editor (`tools/farm_map_editor.html`): screenshot calibration, fixed buildings, farm plots; exports JSON, full map PNG and per-plot pieces
- [x] Screenshot under the SVG grid; blocks only on unlocked plots
- [x] External recipe inputs logged once, as one summary line
- [x] Stitched farm screenshot finalised in the editor: calibration, fixed buildings and farm plots saved to `config/farm_map.json`; layout checked against the real farm
- [x] Editor: reference overlay (wiki plot map, 3-point alignment), zones (buildable / blocked), merged plot outlines, crop to the farm on save
- [x] Barn and silo as movable storage locations (Storage block); the block reserve shrinks until every block fits
- [x] Placement strategies (`strategy`: `coupling | size | auto | all`); `all` writes one output set per strategy in one run

## v0.7 - Production Planner (done)

- [x] Capacity model (barn, silo, fields, animals, machine slots, trees / bushes): parallel lines, queues, maximum rates
- [x] Steady-state quantity calculation tuned to barn/silo limits (linear program, login-driven cycles)
- [x] Mastery modifier: `stars` (default, per-star speed-ups from the Masteries page), `workbench` pluggable (placeholder until its bonuses are known)
- [x] Use the player profile (option B of [docs/player-profile.md](player-profile.md)): resolve every `null` to its level default, then apply the player's values
- [x] Scrape base slots per building (wiki infobox `slots`) for the profile defaults; maximum is 9 per copy, 6 for the lobster pool and duck salon (wiki), checked by the profile validation
- [x] Recommend field, tree and bush counts when the profile leaves them empty (plus nectar bushes per day for the honeycomb)
- [x] Ordered action list and suggested login frequency
- [x] `output/schedule.json` export (plus `schedule.md`)

## v0.8 - Design layer (done)

- [x] `movable` items in the farm map (barn, silo measured but placed by the planner)
- [x] Design layer (`design_layer`): walkable paths between blocks and key buildings, decoration band for decorations and fences (`decor_band`)
- [x] Town and fishing lake layouts were dropped later: the tools plan only the farm

## v0.9 - Combiner (done)

- [x] Block sizes from Production Planner quantities (fields per crop by use, recommended trees / bushes)
- [x] Respect A→B processing order in the physical arrangement (`flow` strategy, goods flows as coupling)
- [x] Functional plan always present; Design plan applied only when requested (`design_layer`)
- [x] Single combined report / data file (`output/combined.md`, `.json`, `.svg`)
- [x] Expansion-friendly full-farm suggestion (lookahead: reserved copies and fields, space check for new buildings)

## v1.0 - Local usable platform (done)

- [x] Settings only in config files: `config/design.json` (layout and design) and `config/planner.json` (production, Combiner); the CLI only says what to run (`--level`, file paths), and every output records the settings it used
- [x] Unified CLI: `python -m src <command>` (`graph`, `layout`, `plan`, `combine`, `scrape`, `all`); the tools' own entry points keep working
- [x] Game fact checker: `python -m src check-facts` reads every row of `docs/game-facts/*.md` with a `wiki:<Page>` source, fetches each page once through the wiki API and reports rows whose page changed after `Checked` or whose numbers are no longer in the page (`output/fact_check.md` / `.json`)
- [x] Visual outputs: one SVG per block (the block on its own grid with the paths around it, legend with its map position) and a collage of every block (`output/blocks/`, `output/combined_blocks/`; setting `block_images`); the whole map stays `layout.svg` / `combined.svg`
- [x] Ready-to-use player-config examples for common levels (`config/examples/`, level defaults only; `python -m src examples`)
- [x] Interactive profile wizard (option D of [docs/player-profile.md](player-profile.md)): `python -m src wizard` asks only about items unlocked at the level and writes the sparse profile
- [x] Documentation: [user guide](user-guide.md) (profile, map, settings, commands, outputs, typical situations)
- [x] Design options: every design option below is off by default and is switched on or tuned in `config/design.json`, so a chosen style is kept between runs
- [x] Nicer paths (option): `path_style` `shortest` (default) or `straight` (a cost per turn: fewer corners and detours); `path_targets` `blocks` (blocks and key buildings, default) or `buildings` (every building; needs `item_gap` ≥ 1)
- [x] Space inside blocks (option): `item_gap` free tiles between the buildings of a block (default 0), so blocks look less packed; field, tree and bush patches stay together. Every block must fit first: the gap is lowered before the reserve, and the report shows it
- [x] Reserved design zones (option): a `design` zone kind in the map editor for existing decorations; no block is placed there, paths may cross it, it is not part of the decoration band (`design_zones`, default on; no effect without such zones)
- [x] Design figures in the report whenever the design layer is on: path tiles, corners, detour ratio, free tiles per block, unreachable buildings, to compare settings

## v1.1 - Release basics (done)

- [x] Python 3.14: `requires-python = ">=3.14"`, the local `venv` and CI use it (the tests pass on 3.14)
- [x] Continuous integration (GitHub Actions): one job on Python 3.14 with Node (so the map editor tests run), `pytest`, `ruff check` and `ruff format --check` on every push and pull request
- [x] `pyproject.toml` with the project metadata, the version (kept only here) and the ruff settings; no packaging, the `requirements*.txt` files stay the way to install
- [x] `pytest` moves from `requirements.txt` to `requirements-dev.txt`; install docs updated
- [x] `CHANGELOG.md`: one `## [x.y.z] - date` heading per version with a few lines; v0.3-v0.9 in short from this roadmap (`?` where the date is not certain)
- [x] `v1.0.0` git tag on the v1.0 commit, a tag for every later version; older milestones get no tag

## v1.2 - Layout in the map editor (done)

- [x] Load `output/layout.json` or `output/combined.json` (its `layout` part) into `tools/farm_map_editor.html` as an overlay (step 7): block frames with names, items, paths, decoration band, as a layer that can be switched on and off
- [x] View only: blocks are not dragged or edited (that is the v2.0+ layout editor); the block list highlights a block, the status bar names the item under the mouse
- [x] Same tile coordinates as the farm map; when the layout's map size differs from the loaded farm map (or it was planned without one), the editor warns and does not shift anything

## v1.3 - Relocation plan (done)

- [x] Current farm: a `current` list in `config/farm_map.json` with the positions of the player's production buildings, shelters, barn and silo now (fields, trees and bushes only as counts), measured in a new editor tab; the Layout Planner ignores it
- [x] Farm map clean-up: `fixed` holds only buildings the game never moves; the barn and the silo leave it and the `movable` flag is removed (old farm maps fail with a clear error; re-save them in the editor)
- [x] The editor offers the item ids and sizes of the loaded layout (v1.2) for the current farm, free text without one; `relocate` checks every size against the data footprint, rotation included
- [x] `python -m src relocate [--layout PATH]`: compares the current farm with `output/combined.json` (else `output/layout.json`); not part of `all`
- [x] Relocation plan as keep / store / place lists: keep = same item at exactly the same place (greedy match per id), store = every other current item, place = target positions grouped by block; no move order is needed, because Layout Edit Mode can store everything (see [docs/game-facts/farm.md](game-facts/farm.md)); a note when a new layout slot is simpler
- [x] Listed apart: reserved copies (space to keep free), current copies the layout has no place for, layout copies the player does not own yet; an unknown id is an error
- [x] Report: `output/relocation.md` / `.json`

## v1.4 - Path network (done)

- [x] Main path from the hub (farmhouse) to the key buildings and the Storage block, built first; side paths join every block to the nearest point of the network
- [x] `main_path_width` (1 or 2, default 1); where a 2-tile main path does not fit between blocks it narrows to 1 there, and the report counts those tiles (a larger `gap` gives it room)
- [x] New `path_style` `stepped`: the staircase closest to the straight line between two points (a diagonal, curved look on the isometric grid); `main_path_style` (default: same as `path_style`) gives mixed styles such as a straight main path with stepped side paths
- [x] Design figures: path tiles of main and side paths apart, narrowed main path tiles; the main path drawn darker in the SVG

## v1.5 - Design templates (done)

- [x] Design template: a small grid pattern of buildings (`location_id` and rect) and decoration tiles (only "taken", no decoration kind), one file per template in `config/templates/<name>.json` (git-ignored, one committed example)
- [x] `templates` in `config/design.json` assigns templates to blocks, e.g. `{"dairy_block": {"template": "dairy_garden", "mode": "reserve"}}`
- [x] Mode `reserve` (default): the block frame grows by the template and keeps its area free; mode `arrange`: the template's buildings go to their template positions, its decoration tiles stay free and the rest of the block is packed around them
- [x] A template is a wish: when the blocks do not fit, `item_gap` is lowered first, then the template is dropped (with a warning), only then the reserve; a building that is not in the block is an error, template copies the player does not own become reserved space; no rotation or mirroring
- [x] Map editor "Templates" tab: cut a template out of the farm map (current items and design zone tiles inside a rectangle) or draw one; a screenshot of another design can be loaded and calibrated as its own background to mark it the same way

## v1.6 - Pre-2.0 hardening (done)

- [x] Data for every wiki level: the scraper reads every level by default (`--level N` cuts off), game version 1.73; `meta.json` `max_level` is the highest level read; the tools still filter by the player level, so the level-56 results stay the same and the Combiner lookahead lists the next unlocks
- [x] Field grants above level 100 ("1 field") are read; footprints of the new trees, the peanut bush and the squirrel house are estimates in `data/overrides/` (see [docs/wiki-gaps.md](wiki-gaps.md))
- [x] Squirrel house: each pair of squirrels makes peanuts every 5 h (into the silo), the plan recommends peanut bushes per day, the layout keeps peanut bushes next to the squirrel house
- [x] Fact checker: number words (`one to three`) count as numbers, derived steps (`(+N each)`) are not checked; every game fact row re-checked
- [x] Combined report: the weighted flow distance (goods / h × tiles apart over every goods flow) to compare layouts
- [x] Placement measured: on the measured farm `item_gap: 1` needs about as many tiles as the unlocked plots have, so it drops to 0 (area, not the packer); a re-placement / swap pass after the greedy packing gained only 6 % flow distance and was left out
- [x] Polish: one log line of overrides per data file, crop names with `+N more` in the combined report, old layout outputs (`layout_town.*`, `layout_<strategy>.*`) removed before writing

## v2+ - Web app (planned)

Target architecture, measurements and decisions: [v2-design.md](v2-design.md). Every sub-version is usable on its own and ends with green CI, a `CHANGELOG.md` entry and a tag. A risky sub-version starts with a spike. From v2.5 on, every screen follows the interface rules in `docs/ui-design.md`, and a sub-version that changes the interface is done only when Playwright passes on phone, tablet and desktop and the live-site tests (`npm run test:live`) pass after the deploy; a real phone is needed only for what no test covers (an emulated Chromium is not every phone browser).

### v2.0 - Core API and data model

- [x] Entry points without file IO (dict in, dict out) for the plan, layout, combined plan and relocation plan (`src/api`); the CLI calls them, its outputs stay the same
- [x] Base map (committed in `data/base_map.json`) and profile map split, with a migration from the one-file `farm_map.json` (`python -m src migrate-map`); the tools read both formats
- [x] Farm profile: player profile + profile map + design and planner settings (+ templates) as one exchangeable JSON (`python -m src farm-profile`, `--farm-profile`)
- [x] `schema_version` in every exchanged input JSON, one tested migration per bump (`src/schema.py`)
- [x] Data bundle: `data/*.json` merged with the overrides into one file (`python -m src bundle`, generated, not committed); the loader and the Core API read it
- Done: every CLI output is byte-identical to v1.6.3 on the example profile; schema and migration tests pass

### v2.0.1 - Map editor for the split map

- [x] The map editor reads and writes the base map and the profile map (files identical to `migrate-map`), opens a one-file map and splits it; only a changed geometry is cropped on save

### v2.1 - Static site and level recommendations

- [x] Astro + TypeScript site with Svelte islands, deployed to GitHub Pages by GitHub Actions after green CI
- [x] Level recommendations for levels 1-100 precomputed at build time (plan + layout on section `base`), one JSON per level
- [x] Level page: plan, login schedule and layout view, mobile-friendly
- [x] Fan Content Policy notice and data attribution in the footer
- Done: every level page loads without Pyodide; Playwright passes on a mobile and a desktop viewport

### v2.2 - Site design and two languages

- [x] Design after the portfolio site drntth.github.io: same stack (Tailwind CSS v4, astro-icon, self-hosted fonts), same tokens and shared classes; a game-like palette (barn red and wheat yellow for headings, buttons and links, a sky blue → grass green background, wood, soil and water as extra tones) and fonts (Fredoka for headings, Nunito for text; Hungarian headings in Nunito, as Fredoka has no ő / ű)
- [x] Header (sticky, language switch, dark mode toggle) and footer (Fan Content Policy notice, data licence, link to the portfolio site and the source) after the portfolio pattern; static background glows
- [x] Two languages: English at the root, Hungarian under `/hu/`; every UI string in `web/content/en.json` and `hu.json` with the same keys; game item names stay English
- [x] The existing pages (home, level page, level picker) in the new design and in both languages
- [x] Palette "summer farm", sampled from a farm screenshot and the Hay Day wiki theme: leaf green as the main colour (buttons, links, headings), barn red as the second, wheat, road (terracotta) and water (teal) as extra tones; own, slightly shifted values for light and dark, every text colour at least 4.5:1
- [x] Name and description cover both tools: "Farm layout & production" (hu "Farmelrendezés és termelés"), the layout first
- [x] Own SVG logo (barn silhouette) in the header and as favicon / touch icon
- [x] Header menu: Levels, How it works, Usage; the source link only in the footer; a hamburger menu with a card grid on small screens (portfolio pattern)
- [x] Home: the level picker and the open button right of the title, a full-width intro, then a card grid of the levels instead of the table
- [x] Two short new pages in both languages: "How it works" (graph → blocks → layout → plan as four step cards) and "Usage" (own farm: install, wizard, map editor, `python -m src all`, links to the docs)
- [x] Level page: a page header with key figures and a compact level switch (‹ N ▾ ›); a "next level" card at the end; sections in the order layout → login actions → plan details → upcoming unlocks
- [x] Layout card: the farm image at full width, the blocks below it as a card grid (name, buildings as chips, fields and crops; the anchor is not in the recommendation JSON yet) instead of the table
- [x] Login actions as step cards in a grid (one card per action type, icon, number, items as chips) instead of two text columns
- [x] Game and planner version as badges in the bottom row of the footer on every page
- Done: Playwright passes on mobile and desktop in both languages and both themes, with no horizontal scroll

### v2.3 - Site structure and farm view

- [x] Layout and plan never on one page: the level page `/levels/N/` is the farm layout (the primary tool), `/levels/N/plan/` the production plan (secondary); a switch between them on both, in both languages
- [x] The layout page shows a short plan summary (2-3 key figures) with a link to the plan page
- [x] Interactive SVG farm view in the page instead of the static image and the "open the image to zoom" hint: pan and zoom with mouse and touch, clickable blocks; area outside the buildable zones faint or hidden instead of red
- [x] Block interactions: click a block (or its legend entry) to highlight it and grey out the others; zoom to a block; a detail panel for the selected block (buildings, copies, fields); hovering a block table row highlights the block on the map and the other way round
- [x] Shorter plan page: a short summary and key figures on top, the login actions grouped by building and collapsed by default
- [x] Realistic login schedule: the player sets a daily active window and the number of logins (planner setting); the default is a few logins a day with long production overnight, not a login every hour around the clock
- [x] From the portfolio site: reveal animations on scroll (respecting `prefers-reduced-motion`); the level card grid and the hamburger menu moved to v2.2
- Done: no page shows layout and plan together; block highlight, zoom and the detail panel work with mouse, touch and keyboard; Playwright passes on mobile and desktop in both languages

### v2.4 - Farm profiles and the plan in the browser

- [x] Interactive, dynamic farm profile form: fields follow the level and start from the level defaults (`null` = level default)
- [x] At least two farm profiles side by side in IndexedDB; JSON export / import; `navigator.storage.persist()`
- [x] Pyodide in a module Web Worker, loaded on the first own calculation; plan and login schedule for the active farm profile
- [x] Pyodide smoke test in CI against the native outputs
- [x] The farm profile form fits a phone and a tablet: one card per location, full-width inputs, placeholders that say who gives the value; Playwright tablet project
- [x] Mobile measurement on a real phone (owner's phone, 2026-11-23: 23.2 s cold, 4.6 s warm, 20.9 s after a reload; [v2-design.md](v2-design.md#pyodide-measurements)); repeatable: the emulated timing `npm run test:perf` and the live-site tests after each deploy
- Done: two farm profiles give their own plans; an exported profile imports unchanged

### v2.5 - UI/UX design

- [x] Research from public sources (WCAG 2.2, the form chapters of Material Design and Apple HIG, the game's own interface): who uses the site on which device, input type per field, validation and error messages, icons and their meaning, text density, touch target size; the rules in a new `docs/ui-design.md`, the decisions in `v2-design.md`
- Parts, one release v2.5.0: (a) research and `docs/ui-design.md` → (b) form and profile check → (c) concept icons and item drawings → (d) pages, Usage, export reminder, accessibility
- [x] Farm profile form by the rules: a dropdown for 5-10 valid values (copies, slots), a button row for 2-4 (mastery stars, beehives); every remaining number validated (whole number, range) with a short message, nothing stored while invalid; an import is validated the same way
- [x] Icons with short labels instead of long text (copies, slots, mastery star, barn, silo, fields, fishing, logins); a short legend instead of the paragraph hint; full labels kept for screen readers
- [x] Every page (home, level layout and plan, How it works, Usage, My farms) reviewed against `docs/ui-design.md`: less text, icons, empty, loading and error states
- [x] Usage page for the web app first (level pages, My farms, export as the backup), the CLI second
- [x] Data safety: the page shows the last export and reminds to export, as the browser may delete stored data (Safari deletes script-written storage after 7 days without a visit; the reminder treats every browser alike, [ui-design.md](ui-design.md#data-safety))
- [x] Accessibility baseline (WCAG 2.2 AA): contrast, touch targets, labels, keyboard, reduced motion; an automated check in Playwright (`@axe-core/playwright`, `web/tests/a11y.spec.ts`)
- [x] Pictures drawn for this site: most places that ask for or show a building, animal, tree, bush or good (for example the chicken coop) get a small own-made drawing (SVG) that looks like the in-game object, so the player recognises exactly what is meant; never a game screenshot or a game asset (Supercell Fan Content Policy), only similar drawings made here; one style and palette, recorded in `docs/ui-design.md`
- [x] Hungarian game item names: decided against; the game has no Hungarian language, so game item names stay English on every page and every other text of the site is in both languages (see [v2-design.md](v2-design.md))
- Done: `docs/ui-design.md` exists; the form accepts only valid values; Playwright passes on phone, tablet and desktop in both languages and themes with no sideways scroll, also with large text; the live-site tests pass after the deploy

### v3.0 - Direction change

- [x] The v2.6 layout view (built, not released) is the base: `FarmView` and the profile layout page stay and are folded into this release
- [x] Web removal: the plan page (`/levels/N/plan/`), the login sections, the Pyodide plan (`plan` worker message) and the plan fields of the farm profile form; the Production Planner and the Combiner stay in the Python core and the CLI
- [x] The farm profile form keeps only what the layout needs: level, building copies (`locations.*.owned`) and fields (`fields_owned`); slots, mastery, barn / silo, fishing and login settings go; suggestions use the level defaults
- [x] One collapsed suggestion panel (`<details>`, closed by default) below the map: small cards with logins per day and a few task tips, from the level's precomputed data
- [x] Landing home page: a welcoming, modern page with an own SVG illustration in the style of the item drawings, a mini farm view of an example level (static map, `layouts/N.svg`) and 3-4 feature cards (map, layout, manual arrangement, suggestions); no game screenshot or asset
- [x] Menu: Home / Editor / Example maps / How it works / Usage; the level pages are the example maps (map only plus the collapsed suggestion panel)
- [x] Editor skeleton at `/editor/`: profile picker, farm view and plot unlock by click; the map editor core (`CORE-START` / `CORE-END`) as a web module, tested with Vitest
- Done: no plan page or login section on the web; the home page, the menu, the suggestion panel and the editor skeleton work in both languages; Playwright passes on phone, tablet and desktop; the live-site tests pass after the deploy

Direction review (decided 2026-12-18): the goal is the owner's own farm laid out well, entered without screenshots or calibration through a friendly step-by-step farm setup, and easy to rebuild in the game; the base map is shared by every player, so the level, the unlocked plots and the building copies are enough. Every other feature is a supplement. Decisions: [v2-design.md](v2-design.md#decisions).

### v3.1 - Own farm without screenshots

- [ ] Farm setup on the web, step by step: level → unlocked plots by click on the drawn map → building copies with item drawings → decor amount → layout; no screenshot, no calibration (the old HTML map editor stays a maintainer tool for the base map)
- [ ] Plot unlock rule: a plot unlocks only next to unlocked land and locks only while the rest stays connected; an import that breaks it is refused, in the Python core and on the web
- [ ] Current farm and relocation plan removed (core, CLI, map editor, docs); old files drop `current` on migration
- [ ] Automatic layout on the own map in the editor, run by a "Recalculate" button with a stale-layout notice; a friendly loading state while Pyodide starts
- [ ] One layout choice, decor amount (few / medium / many); strategy, item gap and reserve in a collapsed advanced part
- [ ] "Try it" on the home page: a sample farm shows a layout at once, from precomputed data
- [ ] Measure the editor timing budgets of `web/tests/perf.spec.ts` (`npm run test:perf`; its budgets of 45 s cold and 35 s after a reload are estimates)
- Done: a profile map made in the farm setup gives the same layout as the same map from the old editor (parity test, Vitest + pytest); the farm setup works with mouse, touch and keyboard

### v3.2 - Into the game

- [ ] Large zoomable map with the tile grid and the item drawings, also as an image to save
- [ ] Build guide: one block at a time, highlighted, with its tile distance from a fixed building (for example the farmhouse)
- Done: every item of a layout can be found in the build guide; Playwright passes on phone, tablet and desktop

### v3.3 - Progress and manual arranger

- [ ] Layout update mode after a level-up or a new plot, chosen by the player: `keep` (placed blocks stay, only new ones are added) or `rebuild` (a fresh layout); `keep` needs pinned blocks in the Layout Planner
- [ ] Free drag of blocks and items with mouse and touch; a moved item can be pinned and a recalculation keeps it
- [ ] "Check" button: overlaps, path network and weighted flow distance from the core
- Done: `keep` never moves a placed block; a dragged layout survives export / import; "Check" matches the CLI on the same layout

### v3.4 - Plot recommendation

- [ ] Per-plot unlock cost (supplies, permits) scraped from the wiki into `data/`; empty where the wiki lists none (`special_2018`)
- [ ] Smallest connected set of plots, unlockable in game order, that fits the blocks of a level or farm profile; fewer plots win ties, then the lower unlock cost
- [ ] Level recommendations laid out on the recommended plots; the farm profile view lists the plots worth unlocking
- Done: tests on small maps check connectivity, the unlock rule and minimality

### v3.5 - Product finder and design zones

- [ ] Product finder from the existing data: for a good, its building, inputs as a tree, chain time and unlock level
- [ ] `design` zones (existing decorations) drawn on the web map
- Done: the product finder matches the recipe data on every good of a level

### v3.6 - Templates, offline

- [ ] Design templates on the web
- [ ] PWA: offline use, service-worker caching of the site files and the Pyodide files
- [ ] A data or core update reaches cached pages and stored farm profiles: version check, stored profiles migrated against the new data (removed or renamed locations, a new maximum level)
- [ ] The old HTML map editor retired once base map measuring works on the web
- Done: the app works offline after the first visit

### Portfolio presentation (unscheduled)

- [ ] README: a short product view first (what it does, a picture, the live link), the technical overview after it
- [ ] "How it works" page: the graph of one production chain as a picture, and a short technical part (scraper, graph, linear program, Python in the browser, tests)
- [ ] Case study on the portfolio site: the decisions and direction changes of the project

### v2.x - Smaller download (unscheduled)

- [ ] scipy → `highspy` for the linear program (~0.9 MB instead of ~13.9 MB); needs approval as a new dependency
- Done: the plan is identical to the scipy run on every level-default profile

### v4.0 - Public, no login

- [ ] Legal pages (Fan Content Policy, CC BY-SA, privacy), performance budget and an accessibility audit (the baseline is v2.5)
- [ ] Moving farm profiles between devices: JSON file / QR export; a Cloudflare Worker + D1 with client-side encryption only if needed

### v5.0 - Optional login

- [ ] Auth and database (Supabase or Cloudflare D1, decided when planned), several farms, sharing by link, migration from the v4 storage

### Ideas without a version

- Optional live-order import (still secondary to the static capacity-driven core)
- Image recognition in the map editor: find the grid and the buildings on a screenshot of a design, the player corrects the result

## In-game TODO

Nothing left: the values the wiki lacks are measured (field limit, barn footprint) or kept as accepted estimates (tree / bush yield, honeycomb rate, 3-star times). The Workbench bonuses wait for the game rollout to reach the account; until then the base times are used. Basis and status of every value: [docs/wiki-gaps.md](wiki-gaps.md).
