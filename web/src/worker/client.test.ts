import { afterEach, describe, expect, it } from "vitest";
import { combineFarmProfile, type CombineResult } from "./client";

const fixture = { result: { level: 56 }, map: { width: 3 }, warnings: [] } as unknown as CombineResult;

describe("combineFarmProfile", () => {
  afterEach(() => {
    globalThis.__combineFixture = undefined;
  });

  it("answers with the test fixture without starting the worker", async () => {
    // node has no Worker: reaching it would throw
    globalThis.__combineFixture = fixture;
    const out = await combineFarmProfile({ name: "x" });
    expect(out).toEqual(fixture);
    expect(out).not.toBe(fixture);
  });
});
