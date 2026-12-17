// Offline inputs of the editor and layout view tests (editor.spec.ts, profile-layout.spec.ts, a11y.spec.ts): the committed
// example profile, the generated combine result (`python -m src web-files`, git-ignored) and the
// seeding of IndexedDB, as the store writes it (idb-keyval, database "farm-production").
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Page } from "@playwright/test";

export const EXAMPLE_ID = "example";

/** The farm profile the combine fixture was computed from (committed). */
export const EXAMPLE_PROFILE = JSON.parse(
  readFileSync(fileURLToPath(new URL("./fixtures/example.farm-profile.json", import.meta.url)), "utf-8"),
) as Record<string, unknown>;

interface Block {
  frame: unknown | null;
  anchor?: string;
  items: unknown[];
}

/** The fixture of `combineFarmProfile` ({result, map, warnings}); the page gets it through `__combineFixture`. */
export const COMBINE_FIXTURE = (() => {
  const path = fileURLToPath(new URL("./fixtures/generated/example.combine.json", import.meta.url));
  try {
    return JSON.parse(readFileSync(path, "utf-8")) as {
      result: {
        weighted_flow_distance: number;
        layout: {
          blocks: Block[];
          design: { main_paths: [number, number][]; paths: [number, number][]; decorations: [number, number][] } | null;
        };
      };
      map: { design_zones: unknown[] };
    };
  } catch {
    throw new Error(`${path} is missing: run "python -m src web-files" in the repository root`);
  }
})();

/** Expected counts of the farm view, all taken from the fixture. */
export function expectedCounts() {
  const blocks = COMBINE_FIXTURE.result.layout.blocks;
  const design = COMBINE_FIXTURE.result.layout.design!;
  const main = design.main_paths.length;
  const mainKeys = new Set(design.main_paths.map(([x, y]) => `${x},${y}`));
  const side = design.paths.filter(([x, y]) => !mainKeys.has(`${x},${y}`)).length;
  return {
    placed: blocks.filter((b) => b.frame !== null).length,
    items: blocks.reduce((n, b) => n + b.items.length, 0),
    anchors: blocks.filter((b) => b.anchor).length,
    main,
    side,
    decoration: design.decorations.length,
    designZones: COMBINE_FIXTURE.map.design_zones.length,
    weightedFlowDistance: COMBINE_FIXTURE.result.weighted_flow_distance,
  };
}

/**
 * Makes the combine call answer from the fixture (no Pyodide). Set before the first navigation.
 * Every combine call reads the fixture once; `combineCalls` counts those reads.
 */
export async function injectFixture(page: Page, fixture: unknown = COMBINE_FIXTURE): Promise<void> {
  await page.addInitScript((fixture) => {
    const g = globalThis as unknown as { __combineCalls: number };
    g.__combineCalls = 0;
    Object.defineProperty(globalThis, "__combineFixture", {
      configurable: true,
      get() {
        g.__combineCalls += 1;
        return fixture;
      },
    });
  }, fixture);
}

/** How many layouts the page has asked for since it loaded (with injectFixture). */
export async function combineCalls(page: Page): Promise<number> {
  return page.evaluate(() => (globalThis as unknown as { __combineCalls: number }).__combineCalls);
}

/** The farm profile stored under *id* in IndexedDB, as the store wrote it; undefined if none. */
export async function storedProfile(page: Page, id = EXAMPLE_ID): Promise<Record<string, unknown> | undefined> {
  return page.evaluate(async (id) => {
    const db = await new Promise<IDBDatabase>((ok, fail) => {
      const req = indexedDB.open("farm-production", 1);
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error);
    });
    const record = await new Promise<{ profile: Record<string, unknown> } | undefined>((ok, fail) => {
      const req = db.transaction("profiles").objectStore("profiles").get(`profile:${id}`);
      req.onsuccess = () => ok(req.result as { profile: Record<string, unknown> } | undefined);
      req.onerror = () => fail(req.error);
    });
    db.close();
    return record?.profile;
  }, id);
}

/** Stores a farm profile in IndexedDB as the store does; needs a page of this origin (goes to "./" first). */
export async function seedProfile(
  page: Page,
  profile: Record<string, unknown>,
  id = EXAMPLE_ID,
  updated = Date.now(),
): Promise<void> {
  await page.goto("./");
  await page.evaluate(
    async ({ id, profile, updated }) => {
      const db = await new Promise<IDBDatabase>((ok, fail) => {
        const req = indexedDB.open("farm-production", 1);
        req.onupgradeneeded = () => {
          if (!req.result.objectStoreNames.contains("profiles")) req.result.createObjectStore("profiles");
        };
        req.onsuccess = () => ok(req.result);
        req.onerror = () => fail(req.error);
      });
      await new Promise<void>((ok, fail) => {
        const tx = db.transaction("profiles", "readwrite");
        tx.objectStore("profiles").put({ id, profile, updated }, `profile:${id}`);
        tx.oncomplete = () => ok();
        tx.onerror = () => fail(tx.error);
      });
      db.close();
    },
    { id, profile, updated },
  );
}
