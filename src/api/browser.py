"""
Browser glue: the Core API calls the web worker (Pyodide) makes.

Every function takes the data bundle as a parsed object and return plain
dicts, so the worker only moves JSON strings across the Python / JS border.
"""

from __future__ import annotations

import logging
from typing import Any

from src.api.core import combined_plan, production_plan
from src.farm_profile import FarmProfile
from src.layout.farm_map import BaseMap, cells_to_tiles, merge_maps
from src.layout.map_view import map_view, tile_rects
from src.loaders.json_loader import dataset_from_bundle
from src.planner.examples import example_profile

Json = dict[str, Any]


class _Collector(logging.Handler):
    """Collects the warnings of the ``src.*`` loggers as ``"logger: message"``."""

    def __init__(self) -> None:
        super().__init__(level=logging.WARNING)
        self.warnings: list[str] = []

    def emit(self, record: logging.LogRecord) -> None:
        self.warnings.append(f"{record.name}: {record.getMessage()}")


def plan_farm_profile(bundle: Json, profile: Json) -> Json:
    """
    Production plan of a farm profile JSON object.

    Returns ``{"result", "files", "warnings"}``: the ``production_plan``
    result and a list of the warnings logged while planning. Raises
    ``ValueError`` (including pydantic's) for an invalid profile and
    ``RuntimeError`` when the plan cannot be solved.
    """
    farm = FarmProfile.model_validate(profile)
    collector = _Collector()
    root = logging.getLogger("src")
    root.addHandler(collector)
    try:
        out = production_plan(bundle, player=farm.player, planner=farm.planner)
    finally:
        root.removeHandler(collector)
    return out | {"warnings": collector.warnings}


def combine_farm_profile(bundle: Json, profile: Json) -> Json:
    """
    Combined plan of a farm profile JSON object: its layout view.

    Laid out on the base map of the bundle merged with the profile map; the
    background screenshot is ignored (it exists only on the player's computer)
    and no block images are drawn. Returns ``{"result", "map", "warnings"}``:
    the ``combined.json`` payload, the farm view of the map (``map.json``
    keys plus ``design_zones`` as rectangles) and the logged warnings. Raises
    like :func:`plan_farm_profile`.
    """
    farm = FarmProfile.model_validate(profile)
    profile_map = farm.profile_map.model_copy(update={"background": None})
    farm_map = merge_maps(BaseMap.model_validate(bundle["base_map"]), profile_map)
    design = farm.design.model_copy(update={"block_images": False})
    collector = _Collector()
    root = logging.getLogger("src")
    root.addHandler(collector)
    try:
        out = combined_plan(
            bundle,
            player=farm.player,
            farm_map=farm_map,
            design=design,
            planner=farm.planner,
            templates=farm.templates,
        )
    finally:
        root.removeHandler(collector)
    design_tiles: set[tuple[int, int]] = set()
    for zone in farm_map.zones:
        if zone.kind == "design":
            design_tiles |= cells_to_tiles(zone.cells)
    view = map_view(farm_map) | {
        "design_zones": tile_rects(design_tiles) if design_tiles else []
    }
    return {"result": out["result"], "map": view, "warnings": collector.warnings}


def level_defaults(bundle: Json, level: int) -> Json:
    """
    Form defaults of *level*: ``{"level", "profile", "locations"}``.

    ``profile`` is the level-default player profile (``example_profile``);
    ``locations`` maps each location in it to its display ``name`` and ``type``.
    """
    data = dataset_from_bundle(bundle)
    profile = example_profile(data, level)
    locations = {
        loc_id: {
            "name": data.locations[loc_id].name,
            "type": data.locations[loc_id].type.value,
        }
        for loc_id in profile["locations"]
    }
    return {"level": level, "profile": profile, "locations": locations}
