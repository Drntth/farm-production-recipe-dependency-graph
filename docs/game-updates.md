# Game updates

Hay Day changes regularly. This file records what is known about recent versions and how to bring the project up to date after an update.

## Process after a game update

1. Read the update notes: [Fandom Update page](https://hayday.fandom.com/wiki/Update) and the official in-game / Supercell announcements.
2. Compare them with `data/meta.json`: game version and wiki revision dates. `python -m src check-facts` lists the game fact rows whose wiki page changed since they were checked, or whose numbers are no longer on the page (`output/fact_check.md`).
3. Work through the table below for every changed mechanic.
4. Re-scrape: `python -m src.scraper --game-version <version>`. Regenerate the example profiles with `python -m src examples`. Run `python -m pytest` and `python -m src.main`. Compare the ids of `data/*.json` before and after (`git diff data/`): a wiki rename must not change an id; map it in `ID_ALIASES` (`src/scraper/normalizer.py`).
5. Fill in values the wiki does not have in `data/overrides/` and new rules in `docs/game-facts/`.
6. Add the version to "Known versions" below.

## Mechanic → affected part

| Game change                                 | What to update                                                                                        |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| New building, good, crop, tree or animal    | scraper parsers, normalizer, re-scrape, quality tests, footprint in overrides, player example config  |
| Changed unlock levels or new level cap      | re-scrape (every level by default), player config                                                     |
| Mastery system (3 stars ↔ Workbench)        | planner mastery modifier, `mastery_system` in the player config, `game-facts/production-buildings.md` |
| Production / growth times, machine slots    | timing fields, `game-facts/production-buildings.md`, Production Planner                               |
| Fields per level, building / shelter copies | `level_limits.json` (scraper: Experience Levels, building lists)                                      |
| Barn / silo capacity, upgrade tables        | player config, `game-facts/storage.md`, capacity model                                                |
| Building sizes, rotation, fixed buildings   | `data/overrides/locations.json`, Layout Planner                                                       |
| Expansion, map size                         | `game-facts/farm.md`, Layout Planner                                                                  |
| Town, sanctuary, fishing lake               | not laid out; `game-facts/fishing-lake.md` (lake goods, fishing spots)                                |
| Decorations, paths                          | Design layer                                                                                          |
| Wiki lags behind the game                   | `data/overrides/`, `known_game_version` in `meta.json`, [wiki-gaps.md](wiki-gaps.md)                  |

## Known versions

| Version | Date       | Changes relevant to the project                                                                                                                                                                                                                             | Source                                   |
| ------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 1.74    | 2026-12-07 | Winter Update: two Building Mastery perks in test (Merge, Instant Complete; documented, not modelled); Fishing Skill opens fishing areas; Farm Together event; temporary Gift Wrapping Station (not in the data); wiki renames (Döner, plural goods titles) | wiki:Update                              |
| 1.73    | 2026-10-05 | Halloween with the temporary Enchanted Workshop (not in the data); Angus fishing helper; mussel beds on the fishing lake; Pearls currency; quality-of-life changes                                                                                          | wiki:Update                              |
| 1.72    | 2026-08-10 | Building Mastery / Workbench (gradual rollout, replaces the 3-star mastery); Boat Destinations; queue several truck orders                                                                                                                                  | wiki:Update                              |
| 1.71    | 2026-06    | 14th anniversary; beach area by the sanctuary for decorations; Birthday Balloon Maker delivered again (2026-06-19)                                                                                                                                          | wiki:Update, wiki:Birthday_Balloon_Maker |
| Spring  | 2026       | quality-of-life changes; crops, axes and saws can be bought with coins                                                                                                                                                                                      | web:vortexgaming.io                      |

Data in the repository was scraped for game version 1.74 with every wiki level (up to 126, see `data/meta.json`). The 1.72 Building Mastery / Workbench is not on the wiki yet, so the data holds 3-star times only.

## Known wiki gaps

Collected in [wiki-gaps.md](wiki-gaps.md), with the value in use for each gap. After an update, recheck its rows and add new gaps there.

## Corrections of earlier assumptions

- The "Balloon Maker" of 1.71 is the seasonal Birthday Balloon Maker, which is on the wiki. It is not part of the planning data.
- The "Kebab Machine" is the existing Döner Kebab Stand (level 32), which is already in the data.
- The 44 plots of the editor's `other` section are the wiki's "Upper Plot 2026" (15) and "Lower Plot 2026" (29) plots, on the wiki since 2026-11-29; the plot-by-plot mapping is still open (see [wiki-gaps.md](wiki-gaps.md)).
