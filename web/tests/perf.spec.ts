// Mobile timing of the browser layout (npm run test:perf; needs the network, Pyodide
// from the CDN): a mid-range Android phone emulated with a 4x slower CPU and Wi-Fi-like
// network. Since v3.0.0 the web has no production plan (D1): the measured run is the
// layout of a farm profile in the editor (the `combine` worker message), from opening
// the editor link to a visible farm view: cold (empty cache) and after a reload (cache
// kept, Pyodide starts again). Writes test-results/perf.json.
// The CPU slowdown hardly reaches the worker's WebAssembly, so the numbers track changes
// between runs; they are not phone numbers. History (browser plan, 2026-11-23): owner's
// phone 23.2 s cold, 20.9 s after a reload; emulated 14.2 / 10.9 s.
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, type Page, test } from "@playwright/test";

const BUDGET = { cold: 45, reload: 35 }; // seconds, load + layout (estimates; measuring them is a v3.1 item in docs/roadmap.md)
const CPU_SLOWDOWN = 4; // the usual mid-range phone setting
// about 30 Mbit/s down, 15 up, 20 ms latency
const WIFI = { offline: false, latency: 20, downloadThroughput: (30e6 / 8) | 0, uploadThroughput: (15e6 / 8) | 0 };

/** Seconds from opening *href* to a visible farm view (Pyodide load + layout). */
async function layoutSeconds(page: Page, href: string): Promise<number> {
  const started = Date.now();
  await page.goto(href);
  await expect(page.getByTestId("farm-view")).toBeVisible({ timeout: 240_000 });
  return (Date.now() - started) / 1000;
}

test("the browser layout on an emulated mid-range phone", async ({ page }, info) => {
  test.skip(!process.env.PERF, "network and minutes: npm run test:perf");
  test.skip(info.project.name !== "mobile", "a phone measurement");
  test.setTimeout(600_000);
  const cdp = await page.context().newCDPSession(page);
  const throttle = async () => {
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_SLOWDOWN });
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", WIFI);
  };
  await throttle();
  await page.goto("profiles/");
  const form = page.getByTestId("new-profile");
  await form.getByRole("textbox", { name: "Name" }).fill("Perf");
  await form.getByRole("spinbutton", { name: "Level" }).fill("60");
  await form.getByRole("button", { name: "Create" }).click();
  const href = await page.getByTestId("editor-links").getByRole("link").first().getAttribute("href");

  const cold = await layoutSeconds(page, href!);
  await throttle();
  const reload = await layoutSeconds(page, href!);

  const result = {
    date: new Date().toISOString(),
    site: info.project.use.baseURL,
    device: "Pixel 7 (emulated)",
    cpuSlowdown: CPU_SLOWDOWN,
    network: WIFI,
    seconds: { cold, reload },
    budget: BUDGET,
  };
  mkdirSync("test-results", { recursive: true });
  writeFileSync("test-results/perf.json", JSON.stringify(result, null, 2) + "\n");
  info.annotations.push({ type: "perf", description: JSON.stringify(result.seconds) });
  console.log(`perf: cold ${cold.toFixed(1)} s, reload ${reload.toFixed(1)} s`);

  expect(cold).toBeLessThan(BUDGET.cold);
  expect(reload).toBeLessThan(BUDGET.reload);
});
