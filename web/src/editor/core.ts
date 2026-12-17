// Map editor core of the web app: pure tile geometry and profile map changes, no DOM.
// The tile helpers (cellsToTiles … rectFromTiles) are ports of the CORE block of
// tools/farm_map_editor.html; core.test.ts runs that block on the same inputs and fails
// when the two drift apart. Tiles: x runs ↘, y runs ↙ (src/layout/render_svg.py).

/** A tile rectangle `[x, y, width, height]`. */
export type Rect = [number, number, number, number];
/** A tile corner `[x, y]`. */
export type Corner = [number, number];
/** A border segment between two tile corners. */
export type Segment = [Corner, Corner];

/** A plot of the base map (`expansions` in data/base_map.json). */
export interface Plot {
  id: string;
  section: string;
  number: number | null;
  cells: Rect[];
}

/** A plot ready to draw: merged cells, outline and bounding box. */
export interface PlotShape {
  id: string;
  cells: Rect[];
  outline: Segment[];
  bbox: Rect;
}

/** A plot as the farm view draws it (the editor); `name` is its short visible name. */
export interface PlotView {
  id: string;
  name: string;
  cells: Rect[];
  unlocked: boolean;
  /** the starting land: drawn, never toggled */
  base: boolean;
}

/** The section of the starting land: always unlocked (FarmExpansion.is_unlocked in Python). */
export const BASE_SECTION = "base";

const tileKey = (x: number, y: number) => `${x},${y}`;

/** Every tile of the rects as "x,y" keys. */
export function cellsToTiles(cells: Rect[]): Set<string> {
  const set = new Set<string>();
  for (const [x, y, w, h] of cells)
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) set.add(tileKey(x + i, y + j));
  return set;
}

/** Tile set → few rectangles: greedy, row runs first, then grown downwards. */
export function tilesToCells(set: Set<string>): Rect[] {
  const tiles = [...set].map((k) => k.split(",").map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const used = new Set<string>();
  const cells: Rect[] = [];
  const free = (x: number, y: number) => set.has(tileKey(x, y)) && !used.has(tileKey(x, y));
  for (const [x, y] of tiles) {
    if (!free(x, y)) continue;
    let w = 1;
    while (free(x + w, y)) w++;
    let h = 1;
    while ([...Array(w).keys()].every((i) => free(x + i, y + h))) h++;
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) used.add(tileKey(x + i, y + j));
    cells.push([x, y, w, h]);
  }
  return cells;
}

/** Union of the cells and the added rects, minus the erased rects, as few rectangles. */
export function mergeCells(cells: Rect[], add: Rect[] = [], erase: Rect[] = []): Rect[] {
  const set = cellsToTiles(cells.concat(add));
  for (const k of cellsToTiles(erase)) set.delete(k);
  return tilesToCells(set);
}

/** Border of the union of cells as tile-corner segments; inner edges left out. */
export function outlineSegments(cells: Rect[]): Segment[] {
  const set = cellsToTiles(cells);
  const runs = new Map<string, number[]>();
  const segs: Segment[] = [];
  const add = (key: string, v: number) => {
    if (!runs.has(key)) runs.set(key, []);
    runs.get(key)!.push(v);
  };
  for (const k of set) {
    const [x, y] = k.split(",").map(Number);
    if (!set.has(tileKey(x, y - 1))) add(`h,${y},-1`, x);
    if (!set.has(tileKey(x, y + 1))) add(`h,${y + 1},1`, x);
    if (!set.has(tileKey(x - 1, y))) add(`v,${x},-1`, y);
    if (!set.has(tileKey(x + 1, y))) add(`v,${x + 1},1`, y);
  }
  for (const [key, starts] of runs) {
    const [axis, line] = key.split(",");
    const l = +line;
    starts.sort((a, b) => a - b);
    let a = starts[0];
    let prev = a;
    for (const s of [...starts.slice(1), null]) {
      if (s !== null && s === prev + 1) {
        prev = s;
        continue;
      }
      segs.push(
        axis === "h"
          ? [
              [a, l],
              [prev + 1, l],
            ]
          : [
              [l, a],
              [l, prev + 1],
            ],
      );
      if (s !== null) a = prev = s;
    }
  }
  return segs;
}

/** Bounding box of the rects. */
export function bbox(cells: Rect[]): Rect {
  const x0 = Math.min(...cells.map((c) => c[0]));
  const y0 = Math.min(...cells.map((c) => c[1]));
  const x1 = Math.max(...cells.map((c) => c[0] + c[2]));
  const y1 = Math.max(...cells.map((c) => c[1] + c[3]));
  return [x0, y0, x1 - x0, y1 - y0];
}

/** The tile rect spanned by two (fractional) tile points, both tiles included. */
export function rectFromTiles(t0: Corner, t1: Corner): Rect {
  const x0 = Math.min(Math.floor(t0[0]), Math.floor(t1[0]));
  const y0 = Math.min(Math.floor(t0[1]), Math.floor(t1[1]));
  const x1 = Math.max(Math.floor(t0[0]), Math.floor(t1[0]));
  const y1 = Math.max(Math.floor(t0[1]), Math.floor(t1[1]));
  return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
}

// ---- web only (not in the HTML core): the farm view's screen units and plot editing

/** Screen units of the farm view (a tile is 2 × 1 units) → tile coordinates (fractional). */
export function unitsToTile(ux: number, uy: number): Corner {
  return [uy + ux / 2, uy - ux / 2];
}

/** Tile coordinates → screen units of the farm view. */
export function tileToUnits(x: number, y: number): Corner {
  return [x - y, (x + y) / 2];
}

/** A plot as drawn: touching rects merged into one shape, its outline and bounding box. */
export function plotShape(plot: Plot): PlotShape {
  const cells = mergeCells(plot.cells);
  return { id: plot.id, cells, outline: outlineSegments(cells), bbox: cells.length ? bbox(cells) : [0, 0, 0, 0] };
}

/** True when the (fractional) tile point lies on a tile of the rects. */
export function pointInCells(cells: Rect[], tx: number, ty: number): boolean {
  const x = Math.floor(tx);
  const y = Math.floor(ty);
  return cells.some(([cx, cy, w, h]) => x >= cx && x < cx + w && y >= cy && y < cy + h);
}

/** The first plot whose tiles hold the tile point, or null (hit test of a click). */
export function plotAt<T extends { cells: Rect[] }>(plots: T[], tx: number, ty: number): T | null {
  return plots.find((p) => pointInCells(p.cells, tx, ty)) ?? null;
}

/** The starting land: never locked, never stored in `unlocked`. */
export function isBasePlot(plot: Pick<Plot, "section">): boolean {
  return plot.section === BASE_SECTION;
}

/** Whether the plot is unlocked in a profile map (the starting land always is). */
export function isUnlocked(plot: Pick<Plot, "id" | "section">, profileMap: { unlocked?: string[] }): boolean {
  return isBasePlot(plot) || (profileMap.unlocked ?? []).includes(plot.id);
}

/**
 * The profile map with the plot unlocked when it was locked, locked when it was unlocked.
 * A new object; the order of the other ids stays, an unlocked plot goes to the end.
 * Throws for the starting land (section `base`), which cannot be locked.
 */
export function toggleUnlocked<T extends { unlocked?: string[] }>(
  profileMap: T,
  plot: Pick<Plot, "id" | "section">,
): T {
  if (isBasePlot(plot)) throw new Error(`${plot.id} is the starting land; it is always unlocked`);
  const unlocked = profileMap.unlocked ?? [];
  const next = unlocked.includes(plot.id) ? unlocked.filter((id) => id !== plot.id) : [...unlocked, plot.id];
  return { ...profileMap, unlocked: next };
}

/** Plots in a stable reading order: by section (as first met), then by number. */
export function sortPlots<T extends Pick<Plot, "section" | "number" | "id">>(plots: T[]): T[] {
  const order = new Map<string, number>();
  for (const p of plots) if (!order.has(p.section)) order.set(p.section, order.size);
  return [...plots].sort(
    (a, b) =>
      (a.section === b.section ? 0 : isBasePlot(a) ? -1 : isBasePlot(b) ? 1 : 0) ||
      order.get(a.section)! - order.get(b.section)! ||
      (a.number ?? 0) - (b.number ?? 0) ||
      a.id.localeCompare(b.id),
  );
}

/** A plot's short name: section and number (`main 22`), the id when it has no number. */
export function plotName(plot: Pick<Plot, "id" | "section" | "number">): string {
  return plot.number === null ? plot.id.replaceAll("_", " ") : `${plot.section.replaceAll("_", " ")} ${plot.number}`;
}
