# User guide

How to get a production plan and a farm layout for your own Hay Day farm. Planning runs locally from the command line; nothing is uploaded. The web site is mainly a farm map editor: the "Editor" page shows the farm view of your farm profile and lets you lock and unlock plots, "Example maps" shows the layout of every level with a closed panel of a few login and task suggestions, and "My farms" keeps your farm profiles in the browser (level, buildings, fields; everything runs in the browser, without uploading anything) ([tools/browser-planner.md](tools/browser-planner.md), [tools/map-editor.md](tools/map-editor.md)). The full production and login plan is only in the command line; the export of a farm profile is read by it with `--farm-profile`, and fields the web form does not show stay in the file untouched. The form takes only valid values (an invalid one is marked and listed, not stored). The browser may delete stored data, so the export file is your backup: each profile shows when it was last saved to a file, and a reminder appears when it changed since an export older than 7 days. The tool pages in [docs/tools/](tools/) explain how the tools work inside; this guide is about using them.

## 1. Install

Needs Python 3.14 or newer.

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python -m src            # lists the commands
```

## 2. Describe your farm: the player profile

The tools read your profile from `config/player.json` (git-ignored). Pick one way to make it:

| Way                                                   | Effort    | Result                                                                                   |
| ----------------------------------------------------- | --------- | ---------------------------------------------------------------------------------------- |
| `python -m src wizard`                                | 5 minutes | asks what is unlocked at your level; Enter keeps a default, `slots=5 stars=3` changes it |
| copy `config/examples/player_level_<N>.json` and edit | low       | a player who bought nothing beyond the level (levels 10-50)                              |
| write it by hand                                      | high      | see [player-profile.md](player-profile.md) for every field                               |

Only the level is required. Every missing value gets its level default: all unlocked copies, base slots, no mastery, full shelters. Two values have no default and are worth adding: `barn_capacity` and `silo_capacity` (without them the plan ignores storage limits and says so). Leave fields, trees and bushes empty if you do not want to count them: the planner recommends a number.

## 3. Measure your map (optional, for a real layout)

Without a map the layout is drawn on an unbounded grid: useful to see the blocks, not to rebuild the farm. For a layout on your own land, open `data/base_map.json` in `tools/farm_map_editor.html` (open the page in a browser) and mark your part of the map on your own screenshot. The steps are in [Measuring with the map editor](tools/map-editor.md#measuring-with-the-map-editor): stitch a screenshot, calibrate it with two rows of fields, mark the fixed buildings, the unlocked plots and the zones:

- `blocked` (red): water, roads, paved strips; nothing is built there.
- `design` (violet): decorations you want to keep; no block goes there, paths may cross.

The geometry every player shares is already in `data/base_map.json`; the editor saves your unlocked plots, `design` zones, current farm and screenshot as `config/profile_map.json`, which the tools use. To continue later, open both files together. A one-file `config/farm_map.json` from before v2.0 still opens in the editor (save it again as a profile map) and the tools read it with a warning; `python -m src migrate-map` splits it too.

To rebuild your farm step by step later, also mark the **current farm** (step 8): where your buildings, shelters, barn and silo stand now, and how many fields, trees and bushes you have.

To keep a design you like, make a **design template** (step 9): cut it out of your farm map, or load a screenshot of another design, calibrate it and mark its buildings and decoration tiles. Save the downloaded file in `config/templates/` and assign it to a block in `config/design.json` (next section).

## 4. Choose how it should look: settings

Settings are files, not command-line options. Copy the examples and edit them; the tools tell you in their log which file they used, and every output records the settings it was made with.

- `config/design.json`: layout and design. Most useful keys: `design_layer` (paths and a decoration band), `path_style` (`straight` for fewer corners, `stepped` for diagonal staircases), `main_path_width` (2 for a wider main path to the key buildings), `main_path_style` (another style for the main path), `item_gap` (room between the buildings of a block), `reserve` (free area per block for later unlocks), `block_images`, `templates` (a design template per block, e.g. `{"dairy_block": {"template": "dairy_garden", "mode": "arrange"}}`: `reserve` keeps its area free, `arrange` puts its buildings at their template positions).
- `config/planner.json`: `production.login_window` (`start` and `end` of your daily active hours, `logins` per day; empty `logins` = suggested), `production.storage_share`, `combiner.lookahead` (levels ahead whose unlocks get space now).

Every key with its default is in [settings.md](settings.md). Placing every block always comes first: if the blocks do not fit, the tools lower `item_gap` first, then drop the design templates and only then lower the reserve, and the report says so.

## 5. Run

```bash
python -m src all                        # graph, farm layout, production plan, combined plan
python -m src combine                    # only the combined plan (layout sized by production)
python -m src plan --level 30            # try another level for one run
python -m src relocate                   # from the current farm to the combined plan (after combine)
```

Every command takes the files it uses (`--player-config`, `--map`, `--design-config`, `--planner-config`, `--output-dir`) to use other files than the defaults; `python -m src <command> -h` lists them.

To keep several farms apart, put each farm's files into one farm profile: `python -m src farm-profile --output config/farm_profile.json` collects the player profile, the map, both settings files and the design templates; `python -m src all --farm-profile config/farm_profile.json` runs every tool from it.

## 6. Read the results (`output/`)

| File                                    | Look at it for                                                                                                      |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `combined.md`                           | the whole plan: blocks upstream → downstream, goods flows between them, expansion, schedule                         |
| `combined.svg`, `combined_blocks/*.svg` | the farm with every block; one image per block to rebuild it in the game, plus `collage.svg`                        |
| `schedule.md`                           | when to log in, what to start at the last login and what to do at every login, recommended fields, trees and bushes |
| `layout.md`, `layout.svg`, `blocks/`    | the layout without production sizing (graph and profile only)                                                       |
| `relocation.md`                         | what stays, what to store, where to place every item, block by block (`relocate`)                                   |

The SVG files open in any browser. To see the layout on your own screenshot, load `layout.json` or `combined.json` in the map editor (step 7, Layout overlay). Coordinates are tiles from the top corner of the map: x along the ↘ edge, y along the ↙ edge. The game's Layout Edit Mode shows no grid, so count tiles from a fixed building.

## 7. Typical situations

- **You reached a new level:** change `level` in `config/player.json` (or run the wizard again) and run `python -m src all`. Copies unlocked within the lookahead already have space in their blocks.
- **Rebuilding the farm:** measure the current farm in the map editor (step 8; load the combined plan in step 7 first, so the ids and sizes are offered), save `config/profile_map.json`, run `python -m src combine` and then `python -m src relocate`. In Layout Edit Mode, store everything in the Store list, then place the items of the Place list block by block. Fields, trees and bushes are counted, not measured, so they always appear under Store and Place. When the report says a new layout slot is simpler, place every item (Keep and Place) in an empty slot instead. Plan again after every re-save of the base map, otherwise `relocate` reports that the layout belongs to another map.
- **A block "does not fit":** unlock or mark more land, lower `reserve` or `item_gap`, or try `strategy: size` in `design.json`.
- **"barn_capacity is not set":** add your barn and silo capacity to the profile.
- **A building "not reachable by a path":** check that the zones around it are right; a building behind a paved strip gets a path to the edge of the buildable land.
- **After a game update:** follow [game-updates.md](game-updates.md). `python -m src check-facts` compares the game fact tables with the wiki and lists the rows to look at (`output/fact_check.md`):
  - `changed`: the wiki page was edited after the row was checked; read the page and update the row (and its `Checked` date);
  - `page error`: the page could not be fetched (renamed, deleted, offline); fix the source or try again;
  - `value not found`: a number of the row is not on the page; only a hint, because the page may write it in words or the value may be derived, so check it by hand.

  `--fail-on-findings` makes the command exit with code 3 when a row is `changed` or has a `page error` (for a scheduled check).

## Limits

- The data covers every level on the wiki (`max_level` in `data/meta.json`); unlocks above it are not known. Above level 56 some footprints are estimates.
- Some values the wiki lacks are estimates (tree and bush yield, honeycomb and peanuts rate); see [wiki-gaps.md](wiki-gaps.md). They change the numbers, not the method.
- Live orders (truck, boat, town visitors, events) are not planned: the plan is a steady state for your farm's capacity.
