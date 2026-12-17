// The profile check: one set of rules for the form, the import and a stored profile.
import { describe, expect, it } from "vitest";
import { newFarmProfile, setLocationValue, setPlayerValue } from "./profile";
import { checkProfile, checkValue, fieldRange, maxLevel, ruleMessage, type Bounds } from "./check";

// the shape of web/public/py/defaults.json (`python -m src web-files`)
const bounds: Bounds = {
  locations: {
    chicken_coop: { name: "Chicken Coop", type: "animal", animal_capacity: 6 },
    bakery: { name: "Bakery", type: "production", max_slots: 9 },
    lobster_pool: { name: "Lobster pool", type: "animal" },
    apple_tree: { name: "Apple tree", type: "tree" },
  },
  limits: {
    "1": { fields: 6, copies: { chicken_coop: 1, bakery: 0 } },
    "3": { fields: 9, copies: { chicken_coop: 3, bakery: 1 } },
    "40": { fields: 63, copies: { chicken_coop: 3, bakery: 2 } },
  },
};

const EN = {
  wholeNumber: "Enter a whole number",
  range: "Between {min} and {max}",
  max: "At most {max} at level {level}",
  min: "At least {min}",
  summary: "{n} fields are invalid",
};

describe("maxLevel", () => {
  it("is the highest level of the data", () => {
    expect(maxLevel(bounds)).toBe(40);
  });
  it("is 1 without level limits, never -Infinity", () => {
    expect(maxLevel({ ...bounds, limits: {} })).toBe(1);
  });
});

describe("whole numbers", () => {
  it("accepts null (the level default) and whole numbers", () => {
    expect(checkValue("player.fields_owned", null, bounds, 3)).toBeNull();
    expect(checkValue("player.fields_owned", 4, bounds, 3)).toBeNull();
  });

  it("refuses fractions and text", () => {
    const error = { path: "player.fields_owned", value: 2.5, rule: "wholeNumber", params: {} };
    expect(checkValue("player.fields_owned", 2.5, bounds, 3)).toEqual(error);
    expect(checkValue("player.fields_owned", Number.NaN, bounds, 3)).toMatchObject({ rule: "wholeNumber" });
  });
});

describe("ranges", () => {
  it("level: empty is not the default, it is an error", () => {
    expect(checkValue("player.level", null, bounds, 3)).toMatchObject({ rule: "wholeNumber" });
  });

  it("level: 1 to the highest level of the data", () => {
    expect(checkValue("player.level", 0, bounds, 3)).toMatchObject({ rule: "range", params: { min: 1, max: 40 } });
    expect(checkValue("player.level", 41, bounds, 3)).toMatchObject({ rule: "range", params: { min: 1, max: 40 } });
  });
});

describe("limits of the level", () => {
  it("copies and fields: at most the level's limit, with the level", () => {
    expect(checkValue("locations.chicken_coop.owned", 3, bounds, 3)).toBeNull();
    expect(checkValue("locations.chicken_coop.owned", 4, bounds, 3)).toEqual({
      path: "locations.chicken_coop.owned",
      value: 4,
      rule: "max",
      params: { max: 3, level: 3 },
    });
    expect(checkValue("player.fields_owned", 10, bounds, 3)).toMatchObject({
      rule: "max",
      params: { max: 9, level: 3 },
    });
  });

  it("without a known limit only the lower bound applies", () => {
    expect(checkValue("locations.apple_tree.owned", 50, bounds, 3)).toBeNull();
    expect(checkValue("locations.apple_tree.owned", -1, bounds, 3)).toEqual({
      path: "locations.apple_tree.owned",
      value: -1,
      rule: "min",
      params: { min: 0 },
    });
  });
});

describe("fields the layout does not use (v3.0.0 D5)", () => {
  it("are not checked: slots, mastery, animals, storage, fishing, logins", () => {
    expect(checkValue("locations.bakery.slots", 99, bounds, 3)).toBeNull();
    expect(checkValue("locations.bakery.mastery_stars", 4, bounds, 3)).toBeNull();
    expect(checkValue("locations.chicken_coop.animals", 99, bounds, 3)).toBeNull();
    expect(checkValue("player.barn_capacity", 60, bounds, 3)).toBeNull();
    expect(checkValue("player.fishing_spots_unlocked", 16, bounds, 3)).toBeNull();
    expect(checkValue("planner.production.login_window.logins", 25, bounds, 3)).toBeNull();
  });
});

describe("fieldRange (the input attributes)", () => {
  it("gives min and max; no max when the limit is unknown", () => {
    expect(fieldRange("player.fields_owned", bounds, 3)).toEqual({ min: 0, max: 9 });
    expect(fieldRange("locations.chicken_coop.owned", bounds, 3)).toEqual({ min: 0, max: 3 });
    expect(fieldRange("locations.apple_tree.owned", bounds, 3)).toEqual({ min: 0 });
  });
});

describe("checkProfile", () => {
  it("a valid profile has no errors", () => {
    let p = newFarmProfile("a", 3);
    p = setLocationValue(p, "chicken_coop", "owned", 2);
    p = setPlayerValue(p, "fields_owned", 9);
    expect(checkProfile(p, bounds)).toEqual([]);
  });

  it("keeps an old profile with removed fields valid: only level, copies and fields count", () => {
    let p = newFarmProfile("a", 3);
    p = setLocationValue(p, "bakery", "slots", 99);
    p = setLocationValue(p, "bakery", "mastery_stars", 7);
    p = setPlayerValue(p, "barn_capacity", 60);
    p = { ...p, planner: { ...p.planner, production: { login_window: { logins: 30 } } } };
    expect(checkProfile(p, bounds)).toEqual([]);
  });

  it("a location row that is not an object gives a clear error, not a TypeError", () => {
    const p = newFarmProfile("a", 3);
    const broken = { ...p, player: { ...p.player, locations: { chicken_coop: null } } } as unknown as typeof p;
    expect(() => checkProfile(broken, bounds)).toThrow('The location "chicken_coop" is not an object');
  });

  it("lists every invalid value of a stored profile, in profile order", () => {
    let p = newFarmProfile("a", 3);
    p = setLocationValue(p, "chicken_coop", "owned", 4);
    p = setPlayerValue(p, "fields_owned", 2.5);
    expect(checkProfile(p, bounds).map((e) => [e.path, e.rule])).toEqual([
      ["player.fields_owned", "wholeNumber"],
      ["locations.chicken_coop.owned", "max"],
    ]);
  });
});

describe("ruleMessage", () => {
  it("fills the template of the error's rule", () => {
    const error = checkValue("player.level", 41, bounds, 3);
    expect(error && ruleMessage(error, EN)).toBe("Between 1 and 40");
    const max = checkValue("locations.chicken_coop.owned", 4, bounds, 3);
    expect(max && ruleMessage(max, EN)).toBe("At most 3 at level 3");
    const min = checkValue("locations.apple_tree.owned", -1, bounds, 3);
    expect(min && ruleMessage(min, EN)).toBe("At least 0");
  });
});
