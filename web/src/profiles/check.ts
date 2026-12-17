// The profile check: the input rules of docs/ui-design.md for the values the layout
// needs (level, building copies, fields; v3.0.0 D5), used by the form, the import and a
// stored profile. Pure: no DOM, no IndexedDB. The bounds come from
// web/public/py/defaults.json (`python -m src web-files`).
// Other keys of an imported or older profile (slots, mastery, storage, login window, ...)
// are kept in the stored JSON untouched and not checked here; the core checks them.
import { fill } from "../i18n";
import type { FarmProfile } from "./types";

/** One location of defaults.json. */
export interface LocationBounds {
  name?: string;
  type: string;
  animal_capacity?: number;
  max_slots?: number;
}

/** The copies unlocked and the fields granted at one level (`limits` in defaults.json). */
export interface LevelLimits {
  fields: number | null;
  /** location id → copies unlocked at the level */
  copies: Record<string, number>;
}

export interface Bounds {
  locations: Record<string, LocationBounds>;
  /** level (as a string key) → limits of that level */
  limits: Record<string, LevelLimits>;
}

export type RuleKey = "wholeNumber" | "range" | "max" | "min";

/** One invalid value: where it is, what was given and which rule it breaks. */
export interface FieldError {
  /** `player.level`, `player.fields_owned` or `locations.<id>.owned` */
  path: string;
  value: unknown;
  rule: RuleKey;
  params: Record<string, number>;
}

/** The min and max of a field (the input attributes); max is absent when the level gives none. */
export interface FieldRange {
  min: number;
  max?: number;
}

interface Spec extends FieldRange {
  /** the max comes from the level (copies, fields): its message names the level */
  levelBound?: boolean;
}

/** The highest level of the data (the level limits go up to it). */
export function maxLevel(bounds: Bounds): number {
  // no limits in the data: level 1 only, never -Infinity (every level invalid)
  return Math.max(1, ...Object.keys(bounds.limits).map(Number));
}

function between(min: number, max: number): Spec {
  return { min, max };
}

/** The rule of one field; undefined for a field the check does not know (it is not checked). */
function specFor(path: string, bounds: Bounds, level: number): Spec | undefined {
  const limit = bounds.limits[String(level)];
  if (path === "player.level") return between(1, maxLevel(bounds));
  if (path === "player.fields_owned")
    return limit?.fields == null ? { min: 0 } : { min: 0, max: limit.fields, levelBound: true };
  const id = /^locations\.([a-z0-9_]+)\.owned$/.exec(path)?.[1];
  if (id === undefined) return undefined;
  const copies = limit?.copies[id];
  return copies === undefined ? { min: 0 } : { min: 0, max: copies, levelBound: true };
}

/** The error of one value at *path*, or null (also for null = the level default). */
export function checkValue(path: string, value: unknown, bounds: Bounds, level: number): FieldError | null {
  const spec = specFor(path, bounds, level);
  if (!spec) return null;
  const fail = (rule: RuleKey, params: Record<string, number>): FieldError => ({ path, value, rule, params });
  // the level is never empty: null (the level default) does not exist for it
  if (value === null || value === undefined) return path === "player.level" ? fail("wholeNumber", {}) : null;
  if (typeof value !== "number" || !Number.isInteger(value)) return fail("wholeNumber", {});
  if (value < spec.min) {
    return spec.max === undefined ? fail("min", { min: spec.min }) : fail("range", { min: spec.min, max: spec.max });
  }
  if (spec.max !== undefined && value > spec.max) {
    return spec.levelBound ? fail("max", { max: spec.max, level }) : fail("range", { min: spec.min, max: spec.max });
  }
  return null;
}

/** The min and max of a field at *level* (for the input attributes). */
export function fieldRange(path: string, bounds: Bounds, level: number): FieldRange {
  const spec = specFor(path, bounds, level) ?? { min: 0 };
  const range: FieldRange = { min: spec.min };
  if (spec.max !== undefined) range.max = spec.max;
  return range;
}

/** Every invalid level, copies or fields value of a profile (a new, imported or stored one), in profile order. */
export function checkProfile(profile: FarmProfile, bounds: Bounds): FieldError[] {
  const level = profile.player.level;
  const errors: FieldError[] = [];
  const check = (path: string, value: unknown) => {
    const error = checkValue(path, value, bounds, level);
    if (error) errors.push(error);
  };
  check("player.level", level);
  check("player.fields_owned", profile.player.fields_owned);
  for (const [id, row] of Object.entries(profile.player.locations ?? {})) {
    // a hand-edited file: a clear message (shown by the import) instead of a TypeError
    if (typeof row !== "object" || row === null || Array.isArray(row)) {
      throw new Error(`The location "${id}" is not an object`);
    }
    check(`locations.${id}.owned`, (row as { owned?: unknown }).owned);
  }
  return errors;
}

/** The message of an error in the page language: the template of its rule, filled. */
export function ruleMessage(error: FieldError, templates: Record<RuleKey, string>): string {
  return fill(templates[error.rule], error.params);
}
