# Farm profiles and the browser planner

The "My farms" page of the site (`/profiles/`, `/hu/profiles/`) keeps farm profiles in the browser and plans them with the unchanged Python core in Pyodide (v2.4). Design and decisions: [v2-design.md](../v2-design.md).

## Build-time files

`python -m src web-files [--data-dir data] [--output-dir web/public/py] [--fixture-dir web/tests/fixtures/generated]` (`src/recommend/web_files.py`, a few seconds) writes the git-ignored files the page loads:

| File               | Content                                                                                                                                                                                                                                                                                  |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `core.zip`         | the `src` modules `src.api.browser` imports (found by following the imports; no scraper, recommend or tests), fixed timestamps                                                                                                                                                           |
| `data_bundle.json` | the data bundle (`python -m src bundle`)                                                                                                                                                                                                                                                 |
| `defaults.json`    | `{"schema_version": 2, "locations": {id: {name, type, animal_capacity?, max_slots?}}, "levels": {"<N>": <level-default player profile>}, "limits": {"<N>": {fields, copies: {id: n}}}}`, levels 1 to max; the form checks the values against `limits`, `animal_capacity` and `max_slots` |

Into `--fixture-dir` it writes `example.combine.json`: `combine_farm_profile` of the committed example farm profile `web/tests/fixtures/example.farm-profile.json` (`config/*.example.json`, level 56, plots unlocked, design layer on). The offline Playwright tests of the layout view show it instead of running Pyodide (`globalThis.__combineFixture`, read by `combineFarmProfile` in `client.ts`). Regenerate the example after a profile format change with `python -m src farm-profile --player-config config/player.example.json --map config/profile_map.example.json --design-config <design.example.json with design_layer true, block_images false> --planner-config config/planner.example.json --name "Example farm" --output web/tests/fixtures/example.farm-profile.json --force`.

The level-default profile is the one of `python -m src examples` (`example_profile`): every unlocked copy, base slots, no mastery, full shelters; trees and bushes `owned: null` (recommended).

## Page

`web/src/components/FarmProfiles.svelte` (a `client:only` island):

1. **Farm profiles**: a list with one tab per profile, a "new profile" form (name, level) and JSON import. Every change is written to IndexedDB at once; the first write asks for `navigator.storage.persist()` once and keeps the result silently. Each profile shows its last export (the time is kept beside the profile in IndexedDB, not in the file) and an export reminder with its own export button when the profile changed since an export older than 7 days or was never exported (`web/src/profiles/backup.ts`, [ui-design.md](../ui-design.md#data-safety)).
2. **Form**: name, level, barn / silo capacity, fields, fishing spots, the daily login window (first and last login, logins per day) and one collapsible group per location type (production, animals, trees, bushes, other) with a card per location and the fields that apply; the cards and full-width inputs fit a phone and a tablet without sideways scrolling. An empty field uses the grey placeholder: a number is the level default, "planner sets" means the planner computes it (trees, bushes, logins), "not set" means no limit (barn, silo, fishing spots); a level change drops the overrides of locations not unlocked at the new level.
3. **Plan**: "Calculate the plan" sends the profile to the worker and shows the plan like the level plan page (`PlanView.svelte`): key figures, login times, the last login, trees and bushes, outside goods, the login actions per building (collapsed), the planner's notes in the page language (`web/src/profiles/warnings.ts` matches the known Python messages; an unknown one stays English), and the time it took (the first calculation shows the Pyodide load and the planning apart). After a reload the worker starts again, so Pyodide loads again; the browser cache only saves the download. A plan made before the profile changed is marked as out of date.

The exported file is the farm profile JSON of `python -m src farm-profile` ([cli.md](../cli.md)), so `python -m src plan --farm-profile <file>` reads it too, and an import of an export is unchanged.

## Validation

The form checks every value against the rules of [docs/ui-design.md](../ui-design.md#input-rules) with one module, `web/src/profiles/check.ts`; the form, the import and a stored profile use the same check.

- Bounds come from `web/public/py/defaults.json` (`python -m src web-files`): the level limits (`limits`: fields and copies per level), `animal_capacity` and `max_slots` per location. Fixed game ranges (stars 0-3, beehives 1-4, fishing spots 0-15, storage 50-1500 in steps of 25, 6 slots for the lobster pool and duck salon) are in the module, cited from `docs/game-facts/`.
- An empty field is the level default (the placeholder), except the level, which is always a number.
- An invalid value is marked (red border, `aria-invalid`, the message linked with `aria-describedby`), is not stored and is not clamped; Calculate is disabled while any value is invalid.
- The summary lists every invalid field with a link; a link opens the closed group of the field and focuses it.
- An import with invalid values is refused with the list (location or field, value, message); nothing is stored. The schema version is checked first.
- A stored profile with invalid values loads with those fields marked and is not planned.
- Messages: `validation` and `importRefused` in `web/content/en.json` and `hu.json`.

## Icons, legend and drawings

- Concept icons are Lucide icons from `web/src/components/icon-data.ts` (generated by `node web/scripts/generate-icon-data.mjs` from the table in [docs/ui-design.md](../ui-design.md#concept-icons-and-legend)), shown by `Icon.svelte`. Each icon has a visible keyword (`profiles.concepts` in `web/content/*.json`); the field's accessible name contains the keyword.
- The full name and a short explanation show in a tooltip only with a pointer that can hover (`@media (hover: hover)`, CSS only). Nothing needed is only in the tooltip: the legend repeats it.
- The legend is a closed `<details>` at the top of the form: the icons and what an empty field means (level default, planner sets, not set).
- Item drawings (`ItemDrawing.svelte`, `web/src/assets/items/`) show each location card's building or animal next to its name, and barn, silo and the fishing spots next to their labels. They are decorative: the printed name is the text.

## Code

| Part                           | Role                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web/src/profiles/types.ts`    | farm profile JSON types, `SCHEMA_VERSIONS` (from `src/schema.py`)                                                                                                                                                                                                                                                                                                                                                                         |
| `web/src/profiles/profile.ts`  | pure functions: `newFarmProfile`, `setLevel`, `setLocationValue`, `setPlayerValue`, `setLoginWindow`, `setName`, `migrate`, `exportJson`, `importJson`                                                                                                                                                                                                                                                                                    |
| `web/src/profiles/store.ts`    | `createProfileStore(backend)`: IndexedDB through idb-keyval (`farm-production` / `profiles`), a Map backend for tests; `requestPersist`                                                                                                                                                                                                                                                                                                   |
| `web/src/profiles/warnings.ts` | `translateWarning`: a planner note (`"<logger>: <message>"`) in the page language by `NOTE_PATTERNS` and `profiles.notes` of `content/*.json`                                                                                                                                                                                                                                                                                             |
| `web/src/worker/`              | `planner.worker.ts` (module worker: Pyodide from jsDelivr, numpy, scipy, pydantic, networkx by wheel URL, `core.zip`), `client.ts` (lazy worker, `planFarmProfile`, `combineFarmProfile`, `warmUp`, `onProgress`, `loadTime`), `messages.ts`                                                                                                                                                                                              |
| `src/api/browser.py`           | `plan_farm_profile(bundle, profile)`: validates the farm profile, calls `production_plan`, returns `result`, `files` and the logged warnings; `combine_farm_profile(bundle, profile)`: merges the bundle's base map with the profile map (background ignored), calls `combined_plan` without block images, returns `result` (the `combined.json` payload), `map` (`map.json` keys plus `design_zones`) and the warnings; `level_defaults` |

Pyodide loads only on the first calculation; the level pages never load it (`tests/site.spec.ts`). The worker reaches the core only through `src.api.browser` (`tests/test_browser.py`). On a Pyodide update change `PYODIDE_VERSION` and the networkx wheel in both `planner.worker.ts` and `web/scripts/pyodide-smoke.mjs`. Only a failed start reloads Pyodide; a planner error keeps it loaded. An import whose level is not in `defaults.json` is refused; stored profiles are migrated to the current schema version when read.

## Checks

- `npm test` (Vitest): profile functions, migration, export → import, the store with a Map backend, the note translation (and that the Python messages it copies still exist).
- `tests/profiles.spec.ts` (Playwright): two profiles kept over a reload, the form follows the level, export → import unchanged, a bad file, the form fits a phone and a tablet (no sideways scrolling); 130% and 160% text; on desktop two profiles planned in Pyodide and the plan checked at phone width (needs the network).
- `tests/language.spec.ts`: no English UI text on the Hungarian pages, "My farms" included.
- `tests/perf.spec.ts` (`npm run test:perf`, network): cold, warm and after-reload timing on an emulated phone, written to `test-results/perf.json`; limits in [development.md](../development.md#automated-checks-instead-of-manual-ones).
- `node web/scripts/pyodide-smoke.mjs` (after `python -m src web-files`; network): plans a fixed farm profile and lays out the example farm profile (`combine_farm_profile`) in Pyodide under Node and compares both JSON results with native CPython character by character; the `pyodide-smoke` CI job runs it with `continue-on-error` (it needs the CDN), so check its result by hand. `tests/test_browser.py` checks that the worker, the smoke test, `package.json` and `requirements.txt` pin the same Pyodide and networkx versions.
