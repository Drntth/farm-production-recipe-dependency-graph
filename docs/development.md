# Development

Setup, checks, CI and releases. Code conventions and the code map: [AGENTS.md](../AGENTS.md); module entry points: [modules.md](modules.md); architecture: [architecture.md](architecture.md).

## Setup

Python 3.14 or newer (`requires-python` in `pyproject.toml`; the code uses 3.14-only syntax). Node.js 22 or newer is needed for the map editor tests and the web site (`web/`, see [Web site](#web-site)).

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements-dev.txt     # runtime (requirements.txt) + pytest, ruff
```

The project is not an installable package: `pyproject.toml` holds only metadata and tool settings, the dependencies are pinned in `requirements*.txt`.

## Checks

A change is done when all three pass:

```bash
python -m pytest                        # every test, no network
ruff check src tests                    # lint
ruff format --check src tests           # formatting (ruff format src tests fixes it)
```

## Tests

| Kind               | Where / how                                                                                                                                              |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit tests         | `tests/test_<area>.py`, one file per module area                                                                                                         |
| Scraper            | trimmed wiki HTML and wikitext in `tests/fixtures/wiki/`; the wiki client is injectable, tests never call the network                                    |
| Real data          | tests marked with `HAS_REAL_DATA` run only when `data/locations.json` exists                                                                             |
| Map editor JS core | `tests/test_farm_map_editor.py` runs the functions between `CORE-START` / `CORE-END` of the editor in node; skipped without node                         |
| Architecture       | `tests/test_architecture.py` compares the package diagram in `architecture.md` with the real imports                                                     |
| Generated examples | `tests/test_examples.py` fails when `config/examples/` is stale: regenerate with `python -m src examples`                                                |
| Web icons          | `web/src/components/icon-data.ts` is generated and committed; `Icon.test.ts` fails when it is stale: in `web/` run `node scripts/generate-icon-data.mjs` |

Rules:

- New behavior gets a test; a bug fix starts with a failing regression test.
- Tests never depend on a specific player level or on the local `config/*.json` files.
- New scraper parsing gets a fixture-based test in `tests/test_scraper.py`.

## CI

`.github/workflows/ci.yml` runs on every push and pull request: Python 3.14 and Node 24, `pip install -r requirements-dev.txt`, then the three checks above. Its `web` job builds the site on levels 1, 20 and 40 and runs the web checks below.

## Web site

The static site in `web/` (Astro, TypeScript, Svelte; [tools/recommend.md](tools/recommend.md)) is built from the level recommendations. Quick local look, the same files GitHub Pages gets:

```bash
./serve-web.sh                             # reuse output/recommendations/ (else levels 1-100), build, serve, open the browser; Ctrl+C stops
./serve-web.sh 1,20,40                     # recompute these levels first
./serve-web.sh --host                      # only on the LAN / Wi-Fi address (a phone on the same Wi-Fi), not localhost or a VPN; prints it
./serve-web.sh stop                        # stop a server left running
```

The steps one by one are below. The npm versions are exact and at least two weeks old when added; `package-lock.json` is committed.

```bash
python -m src recommend --levels 1,20,40   # or every level: python -m src recommend (about 3 minutes)
python -m src web-files                    # core.zip, data bundle, level defaults → web/public/py/ ("My farms"); offline layout test result
cd web
npm ci
npm run check                              # astro check: TypeScript and Svelte
npm test                                   # Vitest: farm profile functions, store, check, editor core, notes (src/**/*.test.ts)
npm run format:check                       # Prettier (Astro, Svelte, TS, CSS, JSON); npm run format fixes it
npm run build                              # dist/; RECOMMENDATIONS_DIR overrides ../output/recommendations
npx playwright install chromium            # once
npm run test:e2e                           # Playwright on the built site, mobile + tablet + desktop
npm run hero:screenshots                   # regenerate the home hero images (src/assets/hero/, offline)
npm run test:perf                          # mobile timing, emulated phone (network; test-results/perf.json)
npm run test:live                          # every Playwright test against GitHub Pages (network; after the deploy)
npm run dev                                # local server with reload
node scripts/pyodide-smoke.mjs             # plan and layout in Pyodide vs. native CPython (network; after web-files)
```

The farm profiles and the browser worker: [tools/browser-planner.md](tools/browser-planner.md).

Deploy: `.github/workflows/pages.yml` runs after a green CI run of a push to `main`. It computes levels 1-100, runs `python -m src web-files`, builds `web/dist` and deploys it to GitHub Pages. One-time setting in the repository: Settings → Pages → Source "GitHub Actions". The generated recommendations are not committed. After the deploy its `live-check` job runs `python -m src web-files` (the tests read the example farm profile's offline result) and then every Playwright test against the live site with `SITE_URL`, checks that `version.json` holds the deployed commit, and writes the mobile timing into the run summary; it needs the network, so it runs with `continue-on-error`: check its result after each deploy.

## Automated checks instead of manual ones

| Manual check before                     | Automated                                                                                                                                                                                                                                                                                           |
| --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| the form fits a phone and a tablet      | `tests/profiles.spec.ts`: no sideways scroll on the phone, tablet and desktop projects, at 130% and 160% text (the phone at 360 CSS px)                                                                                                                                                             |
| no English left on the Hungarian pages  | `tests/language.spec.ts`: no English string of `content/en.json` (that has a Hungarian text) on any `/hu/` page, menus and closed sections included                                                                                                                                                 |
| the combine's notes                     | `src/profiles/warnings.test.ts` (Vitest) and the Pyodide test of `tests/editor.spec.ts`                                                                                                                                                                                                             |
| a level picked on a slow phone          | `tests/site.spec.ts`: a level chosen before the picker's script loads is kept                                                                                                                                                                                                                       |
| mobile timing                           | `tests/perf.spec.ts` (`npm run test:perf`): 4x CPU slowdown, Wi-Fi-like network; cold, warm and after a reload, with budgets                                                                                                                                                                        |
| the live site is the new build          | `tests/live.spec.ts` (`npm run test:live`, CI `live-check`): `version.json` holds the expected commit                                                                                                                                                                                               |
| the pages meet WCAG 2.2 A/AA (axe)      | `web/tests/a11y.spec.ts`: home, the example maps list, a level page (suggestion panel closed and open), the editor, How it works, Usage and My farms in both languages, both themes, phone and desktop; the main controls at least 44 CSS px on the phone; no motion under `prefers-reduced-motion` |
| the editor core matches the HTML editor | `src/editor/core.test.ts` (Vitest): runs the CORE block of `tools/farm_map_editor.html` on the same inputs, every base map plot included; fails when they differ                                                                                                                                    |
| the landing page and the editor         | `tests/home.spec.ts`, `tests/editor.spec.ts`: landing sections and links, the hero screenshot per theme, the mini map as the script-free `FarmView` preview with a farm model for every placed item and fixed object, the editor's plot switches (Tab, Enter / Space, click), hatch and legend, the saved `unlocked` list                                    |
| a failed script leaves the page usable  | `web/tests/states.spec.ts`: the level and home pages with an island script aborted (`route.abort`); the level page and its suggestion panel without any script                                                                                                                                      |

Limits: the emulation is Chromium, not every phone browser, and its CPU slowdown hardly reaches the planner's WebAssembly worker, so `perf.json` tracks changes between runs and is not a phone measurement. A real phone is needed only for what these tests do not cover.

## Common changes

| Change                    | Also update                                                                                                  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------ |
| New tool setting          | model field in `src/settings.py`, value in the example config, a row in [settings.md](settings.md), a test   |
| New node attribute        | the CSV column list and the GraphML key list in `src/exporters/`                                             |
| New data field            | the pydantic model in `src/models/` (models forbid extra keys), [data-model.md](data-model.md)               |
| Input file format change  | bump `CURRENT` in `src/schema.py`, one migration in `MIGRATIONS` and a test in `tests/test_schema.py`        |
| New configurable location | `config/player.example.json` (`tests/test_config.py` checks it against the data)                             |
| New CLI tool              | a `COMMANDS` entry in `src/cli.py`, [cli.md](cli.md), the diagrams in [architecture.md](architecture.md)     |
| Recommendation format     | bump `recommendation` / `recommendation_index` in `src/schema.py` and the version check in `web/src/data.ts` |
| New tool output or input  | the Core API in `src/api/core.py` (returns every file); the tool's `cli.py` only reads and writes            |
| How a tool works          | its page in [tools/](tools/) in the same commit                                                              |
| Game update               | follow [game-updates.md](game-updates.md): re-scrape, run the tests, record the version and new wiki gaps    |

## Releases

1. Finish the milestone: tick it in [roadmap.md](roadmap.md) and update the status line of the README.
2. Bump `version` in `pyproject.toml` (SemVer; the version lives only there).
3. Move the `CHANGELOG.md` Unreleased lines into `## [x.y.z] - YYYY-MM-DD`.
4. Commit, then tag the commit: `git tag -a vX.Y.Z -m "..."`.
