// The web map editor core, and a cross-check against the CORE block of the old HTML editor
// (tools/farm_map_editor.html): the ported helpers must give the same output on the same
// inputs, the plots of the shared base map included.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  bbox,
  isBasePlot,
  isUnlocked,
  mergeCells,
  outlineSegments,
  plotAt,
  plotName,
  plotShape,
  pointInCells,
  rectFromTiles,
  sortPlots,
  tileToUnits,
  toggleUnlocked,
  unitsToTile,
  type Plot,
  type Rect,
} from "./core";

const root = (path: string) => fileURLToPath(new URL(`../../../${path}`, import.meta.url));

/** The HTML editor's Core object, loaded the way tests/test_farm_map_editor.py does it. */
const htmlCore = (() => {
  const html = readFileSync(root("tools/farm_map_editor.html"), "utf-8");
  const block = html.split("// CORE-START", 2)[1].split("// CORE-END", 2)[0];
  const code = block.slice(block.indexOf("\n") + 1);
  const module = { exports: {} as Record<string, (...args: unknown[]) => unknown> };
  new Function("module", code)(module);
  return module.exports;
})();

const baseMap = JSON.parse(readFileSync(root("data/base_map.json"), "utf-8")) as {
  width: number;
  height: number;
  expansions: Plot[];
};

const sortSegs = (segs: unknown[]) => segs.map((s) => JSON.stringify(s)).sort();

describe("same output as the HTML editor core", () => {
  const cases: Array<[Rect[], Rect[], Rect[]]> = [
    [
      [[0, 0, 2, 1]],
      [
        [2, 0, 1, 1],
        [0, 0, 1, 1],
      ],
      [],
    ],
    [[[0, 0, 3, 1]], [], [[1, 0, 1, 1]]],
    [
      [
        [5, 5, 3, 4],
        [8, 5, 2, 2],
        [6, 9, 1, 3],
      ],
      [],
      [[6, 6, 1, 1]],
    ],
  ];

  it("mergeCells", () => {
    for (const [cells, add, erase] of cases) {
      expect(mergeCells(cells, add, erase)).toEqual(htmlCore.mergeCells(cells, add, erase));
    }
  });

  it("outlineSegments", () => {
    for (const [cells] of cases) {
      expect(sortSegs(outlineSegments(cells))).toEqual(sortSegs(htmlCore.outlineSegments(cells) as unknown[]));
    }
  });

  it("bbox and rectFromTiles", () => {
    for (const [cells] of cases) expect(bbox(cells)).toEqual(htmlCore.bbox(cells));
    expect(rectFromTiles([5.7, 2.1], [3.2, 4.9])).toEqual(htmlCore.rectFromTiles([5.7, 2.1], [3.2, 4.9]));
  });

  it("every plot of the shared base map merges and outlines the same", () => {
    expect(baseMap.expansions.length).toBeGreaterThan(0);
    for (const plot of baseMap.expansions) {
      const shape = plotShape(plot);
      expect(shape.cells, plot.id).toEqual(htmlCore.mergeCells(plot.cells));
      expect(sortSegs(shape.outline), plot.id).toEqual(sortSegs(htmlCore.outlineSegments(plot.cells) as unknown[]));
    }
  });
});

describe("plot geometry", () => {
  const plots: Plot[] = [
    { id: "base_1", section: "base", number: 1, cells: [[0, 0, 4, 4]] },
    {
      id: "main_2",
      section: "main",
      number: 2,
      cells: [
        [4, 0, 2, 2],
        [4, 2, 2, 2],
      ],
    },
    { id: "main_1", section: "main", number: 1, cells: [[0, 4, 4, 2]] },
    { id: "special", section: "special", number: null, cells: [] },
  ];

  it("merges touching rects into one shape with one outline", () => {
    const shape = plotShape(plots[1]);
    expect(shape.cells).toEqual([[4, 0, 2, 4]]);
    expect(shape.outline).toHaveLength(4);
    expect(shape.bbox).toEqual([4, 0, 2, 4]);
    expect(plotShape(plots[3]).bbox).toEqual([0, 0, 0, 0]);
  });

  it("hit test: a tile point finds its plot, the gap none", () => {
    expect(pointInCells([[4, 0, 2, 4]], 5.9, 3.99)).toBe(true);
    expect(pointInCells([[4, 0, 2, 4]], 6, 1)).toBe(false);
    expect(plotAt(plots, 1.5, 4.2)?.id).toBe("main_1");
    expect(plotAt(plots, 4.1, 0.1)?.id).toBe("main_2");
    expect(plotAt(plots, 10, 10)).toBeNull();
  });

  it("screen units and tiles convert both ways (a tile is 2 × 1 units)", () => {
    expect(tileToUnits(3, 1)).toEqual([2, 2]);
    expect(unitsToTile(2, 2)).toEqual([3, 1]);
    const [x, y] = unitsToTile(...tileToUnits(7.25, 2.5));
    expect([x, y]).toEqual([7.25, 2.5]);
  });

  it("sorts the starting land first, then by section and number", () => {
    expect(sortPlots(plots).map((p) => p.id)).toEqual(["base_1", "main_1", "main_2", "special"]);
  });

  it("names a plot by section and number", () => {
    expect(plotName(plots[1])).toBe("main 2");
    expect(plotName(plots[3])).toBe("special");
    expect(plotName({ id: "second_2018_3", section: "second_2018", number: 3 })).toBe("second 2018 3");
  });
});

describe("unlocking plots in a profile map", () => {
  const main = { id: "main_2", section: "main" };
  const base = { id: "base_1", section: "base" };

  it("unlocks a locked plot at the end and locks an unlocked one", () => {
    const map = { schema_version: 1, unlocked: ["main_1", "base_1"], zones: [] };
    const opened = toggleUnlocked(map, main);
    expect(opened.unlocked).toEqual(["main_1", "base_1", "main_2"]);
    expect(opened.zones).toBe(map.zones);
    expect(map.unlocked).toEqual(["main_1", "base_1"]); // not changed in place
    expect(toggleUnlocked(opened, main).unlocked).toEqual(["main_1", "base_1"]);
  });

  it("works on a profile map without the key", () => {
    const map: { schema_version: number; unlocked?: string[] } = { schema_version: 1 };
    expect(toggleUnlocked(map, main)).toEqual({ schema_version: 1, unlocked: ["main_2"] });
  });

  it("never locks the starting land", () => {
    expect(isBasePlot(base)).toBe(true);
    expect(isUnlocked(base, {})).toBe(true);
    expect(isUnlocked(main, { unlocked: [] })).toBe(false);
    expect(() => toggleUnlocked({ unlocked: ["base_1"] }, base)).toThrow(/starting land/);
  });

  it("the base map has starting land plots, and every example plot id exists in it", () => {
    const ids = new Set(baseMap.expansions.map((e) => e.id));
    expect(baseMap.expansions.some(isBasePlot)).toBe(true);
    const example = JSON.parse(readFileSync(root("web/tests/fixtures/example.farm-profile.json"), "utf-8")) as {
      profile_map: { unlocked: string[] };
    };
    expect(example.profile_map.unlocked.filter((id) => !ids.has(id))).toEqual([]);
  });
});
