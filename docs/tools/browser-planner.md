# Farm profiles and the browser planner

The "My farms" page of the site (`/profiles/`, `/hu/profiles/`) keeps farm profiles in the browser (v2.4); the map editor (`/editor/`, `/hu/editor/`) computes their farm view with the unchanged Python core in Pyodide (v3.0.0). The production plan and the login settings left the web in v3.0.0: `plan_farm_profile` stays in Python and the CLI only. Design and decisions: [v2-design.md](../v2-design.md).

## Build-time files

`python -m src web-files [--data-dir data] [--output-dir web/public/py] [--fixture-dir web/tests/fixtures/generated]` (`src/recommend/web_files.py`, a few seconds) writes the git-ignored files the page loads:

| File               | Content                                                                                                                                                                                                                                                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core.zip`         | the `src` modules `src.api.browser` imports (found by following the imports; no scraper, recommend or tests), fixed timestamps                                                                                                                                                                                                            |
| `data_bundle.json` | the data bundle (`python -m src bundle`)                                                                                                                                                                                                                                                                                                  |
| `defaults.json`    | `{"schema_version": 2, "locations": {id: {name, type, animal_capacity?, max_slots?}}, "levels": {"<N>": <level-default player profile>}, "limits": {"<N>": {fields, copies: {id: n}}}}`, levels 1 to max; the form checks the level, fields and copies against `limits` (`animal_capacity` and `max_slots` stay in the file for the core) |

Into `--fixture-dir` it writes `example.combine.json`: `combine_farm_profile` of the committed example farm profile `web/tests/fixtures/example.farm-profile.json` (level 56, plots unlocked, design layer on). The offline Playwright tests of the editor show it instead of running Pyodide (`globalThis.__combineFixture`, read by `combineFarmProfile` in `client.ts`). Regenerate it after a profile format change with `python -m src farm-profile --player-config config/player.example.json --map config/profile_map.example.json --design-config <design.example.json with design_layer true, block_images false> --planner-config config/planner.example.json --name "Example farm" --output web/tests/fixtures/example.farm-profile.json --force`.

The level-default profile is the one of `python -m src examples` (`example_profile`): every unlocked copy, base slots, no mastery, full shelters; trees and bushes `owned: null` (recommended).

## Page

`web/src/components/FarmProfiles.svelte` (a `client:only` island):

1. **Farm profiles**: a list with one tab per profile, a "new profile" form (name, level) and JSON import. Every change is written to IndexedDB at once; the first write asks for `navigator.storage.persist()` once and keeps the result silently. Each profile shows its last export (the time is kept beside the profile in IndexedDB, not in the file) and an export reminder with its own export button when the profile changed since an export older than 7 days or was never exported (`web/src/profiles/backup.ts`, [ui-design.md](../ui-design.md#data-safety)). Each profile links to the editor (`/editor/?id=<id>`).
2. **Form** (v3.0.0): only name, level, `fields_owned` and `locations.*.owned` (the copies per location, one collapsible group per location type with a card per location). Slots, mastery, barn / silo, fishing spots, beehives, animals and the login window are not shown. Their values in a stored or imported profile stay untouched and are exported unchanged; the web does not check them (the core validates them when it combines). A level change drops the copy overrides of locations not unlocked at the new level.

There is no plan section and no Calculate button; the layout of a profile is the editor's farm view ([map-editor.md](map-editor.md#web-editor)). `/profiles/layout/?id=` redirects to `/editor/?id=`.

The exported file is the farm profile JSON of `python -m src farm-profile` ([cli.md](../cli.md)), so `python -m src plan --farm-profile <file>` reads it too, and an import of an export is unchanged.

## Validation

The form checks every value against the rules of [docs/ui-design.md](../ui-design.md#input-rules) with one module, `web/src/profiles/check.ts`; the form, the import and a stored profile use the same check.

- Bounds come from `web/public/py/defaults.json` (`python -m src web-files`): the level limits (`limits`: fields and copies per level). `check.ts` covers only the level, `fields_owned` and `owned` of the locations; the other fields of a profile are not checked on the web.
- An empty field is the level default (the placeholder), except the level, which is always a number.
- An invalid value is marked (red border, `aria-invalid`, the message linked with `aria-describedby`), is not stored and is not clamped.
- The summary lists every invalid field with a link; a link opens the closed group of the field and focuses it.
- An import with invalid values is refused with the list (location or field, value, message); nothing is stored. The schema version is checked first.
- A stored profile with invalid values loads with those fields marked; the editor does not plan it until the form is fixed.
- Messages: `validation` and `importRefused` in `web/content/en.json` and `hu.json`.

## Icons, legend and drawings

- Concept icons are Lucide icons from `web/src/components/icon-data.ts` (generated by `node web/scripts/generate-icon-data.mjs` from the table in [docs/ui-design.md](../ui-design.md#concept-icons-and-legend)), shown by `Icon.svelte`. Each icon has a visible keyword (`profiles.concepts` in `web/content/*.json`); the field's accessible name contains the keyword.
- The full name and a short explanation show in a tooltip only with a pointer that can hover (`@media (hover: hover)`, CSS only). Nothing needed is only in the tooltip: the legend repeats it.
- The legend is a closed `<details>` at the top of the form: the icons and what an empty field means (level default).
- Item drawings (`ItemDrawing.svelte`, `web/src/assets/items/`) show each location card's building or animal next to its name,. They are decorative: the printed name is the text.

## Code

| Part                           | Role                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web/src/profiles/types.ts`    | farm profile JSON types, `SCHEMA_VERSIONS` (from `src/schema.py`)                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `web/src/profiles/profile.ts`  | pure functions: `newFarmProfile`, `setLevel`, `setLocationValue`, `setPlayerValue` (the form sets only `fields_owned`), `setName`, `migrate`, `exportJson`, `importJson`                                                                                                                                                                                                                                                                                                                       |
| `web/src/profiles/store.ts`    | `createProfileStore(backend)`: IndexedDB through idb-keyval (`farm-production` / `profiles`), a Map backend for tests; `requestPersist`                                                                                                                                                                                                                                                                                                                                                        |
| `web/src/profiles/warnings.ts` | `translateWarning`: a note of the combine (`"<logger>: <message>"`) in the page language by `NOTE_PATTERNS` and `profiles.notes` of `content/*.json`                                                                                                                                                                                                                                                                                                                                           |
| `web/src/worker/`              | `planner.worker.ts` (module worker: Pyodide from jsDelivr, numpy, scipy, pydantic, networkx by wheel URL, `core.zip`), `client.ts` (lazy worker, `combineFarmProfile`, `warmUp`, `onProgress`, `loadTime`), `messages.ts`                                                                                                                                                                                                                                                                      |
| `src/api/browser.py`           | `plan_farm_profile(bundle, profile)` (CLI and tests only, no worker message since v3.0.0): validates the farm profile, calls `production_plan`, returns `result`, `files` and the logged warnings; `combine_farm_profile(bundle, profile)`: merges the bundle's base map with the profile map (background ignored), calls `combined_plan` without block images, returns `result` (the `combined.json` payload), `map` (`map.json` keys plus `design_zones`) and the warnings; `level_defaults` |

Pyodide loads only when the editor (or the profile layout redirect page) plans a layout; the example map pages and the landing page never load it (`tests/site.spec.ts`). The worker reaches the core only through `src.api.browser` (`tests/test_browser.py`). On a Pyodide update change `PYODIDE_VERSION` and the networkx wheel in both `planner.worker.ts` and `web/scripts/pyodide-smoke.mjs`. Only a failed start reloads Pyodide; a planner error keeps it loaded. An import whose level is not in `defaults.json` is refused; stored profiles are migrated to the current schema version when read.

## Checks

- `npm test` (Vitest): profile functions, migration, export → import, the store with a Map backend, the check module (level, fields, copies only), `src/editor/core.test.ts` (the editor core against the HTML editor's CORE block), the note translation (and that the Python messages it copies still exist).
- `tests/profiles.spec.ts` (Playwright): two profiles kept over a reload, the form follows the level, export → import unchanged (fields the form does not show stay), a bad file, the form fits a phone and a tablet (no sideways scrolling); 130% and 160% text. `tests/editor.spec.ts`: the editor's farm view and plot switches (offline fixture; a Pyodide run needs the network).
- `tests/language.spec.ts`: no English UI text on the Hungarian pages, "My farms" included.
- `tests/perf.spec.ts` (`npm run test:perf`, network): cold, warm and after-reload timing on an emulated phone, written to `test-results/perf.json`; limits in [development.md](../development.md#automated-checks-instead-of-manual-ones).
- `node web/scripts/pyodide-smoke.mjs` (after `python -m src web-files`; network): plans a fixed farm profile (`plan_farm_profile`) and lays out the example farm profile (`combine_farm_profile`) in Pyodide under Node and compares both JSON results with native CPython character by character; the `pyodide-smoke` CI job runs it with `continue-on-error` (it needs the CDN), so check its result by hand. `tests/test_browser.py` checks that the worker, the smoke test, `package.json` and `requirements.txt` pin the same Pyodide and networkx versions.
