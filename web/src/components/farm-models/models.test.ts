import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DEFAULT_SIZE, modelFor, modelIds, modelSvg } from "./models";

const data = (name: string) =>
  JSON.parse(readFileSync(fileURLToPath(new URL(`../../../../data/${name}`, import.meta.url)), "utf8"));

/** Every tag is closed in order (a cheap well-formedness check of the model markup). */
function balanced(svg: string): boolean {
  const stack: string[] = [];
  for (const [, close, name, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)\b[^>]*?(\/?)>/g)) {
    if (close) {
      if (stack.pop() !== name) return false;
    } else if (!self) stack.push(name);
  }
  return stack.length === 0;
}

describe("farm models", () => {
  const ids = modelIds();

  it("has a model for every farm location and every fixed object of the base map", () => {
    const farm = (data("locations.json") as { id: string; area: string }[])
      .filter((l) => l.area === "farm")
      .map((l) => l.id);
    const fixed = (data("base_map.json").fixed as { id: string }[]).map((f) => f.id);
    for (const id of [...farm, "field", ...fixed]) expect(ids, id).toContain(id);
  });

  it("draws every model on its default footprint as well-formed, self-contained markup", () => {
    for (const id of ids) {
      const [w, d] = DEFAULT_SIZE[id] ?? [2, 2];
      const m = modelFor(id, w, d)!;
      expect(m.h, id).toBeGreaterThan(0);
      expect(balanced(m.svg), `${id}: tags`).toBe(true);
      // inlined many times on one page: no ids, no references, no broken numbers
      expect(m.svg, id).not.toMatch(/\sid=|url\(#|NaN|undefined|Infinity/);
    }
  });

  it("draws a rotated footprint too", () => {
    for (const id of ids) {
      const [w, d] = DEFAULT_SIZE[id] ?? [2, 2];
      expect(modelFor(id, d, w)!.svg, id).not.toMatch(/NaN|undefined/);
    }
  });

  it("gives a standalone picture for a model id and null for an unknown one", () => {
    expect(modelSvg("barn")).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="[-\d. ]+"/);
    expect(modelSvg("no_such_item")).toBeNull();
    expect(modelFor("no_such_item", 1, 1)).toBeNull();
  });
});
