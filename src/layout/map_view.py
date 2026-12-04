"""
The farm map as the site's farm view draws it (``map.json``).

Usable tiles as rectangles and their bounds, the outline of every farm
section and the fixed buildings. Used for the level recommendations at build
time and for a farm profile in the browser.
"""

from __future__ import annotations

from typing import Any

from src.layout.farm_map import FarmMap, Tile, outline_segments
from src.schema import stamp

Json = dict[str, Any]


def tile_rects(tiles: set[Tile]) -> list[list[int]]:
    """
    *tiles* as ``[x, y, w, h]`` rectangles: runs along x, equal runs of
    consecutive rows merged. Deterministic; not the fewest rectangles.
    """
    runs: dict[int, list[tuple[int, int]]] = {}
    for y in sorted({y for _, y in tiles}):
        xs = sorted(x for x, ty in tiles if ty == y)
        start = prev = xs[0]
        for x in [*xs[1:], None]:
            if x is not None and x == prev + 1:
                prev = x
                continue
            runs.setdefault(y, []).append((start, prev - start + 1))
            if x is not None:
                start = prev = x
    open_rects: dict[tuple[int, int], list[int]] = {}  # (x, w) -> rect
    rects: list[list[int]] = []
    for y in sorted(runs):
        current = set(runs[y])
        for key in list(open_rects):
            rect = open_rects[key]
            if key in current and rect[1] + rect[3] == y:
                rect[3] += 1
                current.discard(key)
            else:
                rects.append(open_rects.pop(key))
        for x, w in sorted(current):
            open_rects[x, w] = [x, y, w, 1]
    rects.extend(open_rects.values())
    return sorted(rects, key=lambda r: (r[1], r[0]))


def map_view(farm_map: FarmMap) -> Json:
    """
    The farm view of *farm_map*:
    usable tiles (unlocked plots, buildable minus blocked zones) as
    rectangles and their bounds, the outline of every farm section (shown
    faint) and the fixed buildings.
    """
    usable = farm_map.usable_tiles() or set()
    bounds = None
    if usable:
        xs, ys = [x for x, _ in usable], [y for _, y in usable]
        bounds = [min(xs), min(ys), max(xs) - min(xs) + 1, max(ys) - min(ys) + 1]
    return stamp(
        "recommendation_map",
        {
            "width": farm_map.width,
            "height": farm_map.height,
            "usable": tile_rects(usable) if usable else [],
            "usable_bounds": bounds,
            "farm_outline": [
                [a[0], a[1], b[0], b[1]]
                for a, b in outline_segments(farm_map.farm_tiles())
            ],
            "fixed": [
                {"id": f.id, "name": f.label, "x": f.x, "y": f.y}
                | {"width": f.width, "height": f.height}
                for f in farm_map.placed_fixed
            ],
        },
    )
