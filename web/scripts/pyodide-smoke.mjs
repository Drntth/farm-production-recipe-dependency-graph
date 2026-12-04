// Pyodide smoke test: plan a fixed farm profile and lay out the example farm
// profile in Pyodide (npm `pyodide`, packages from the jsDelivr CDN) and
// compare both results with native CPython.
//
//   python -m src web-files            # core.zip, data_bundle.json (once)
//   node web/scripts/pyodide-smoke.mjs # from the repository root
//
// Needs python (with requirements.txt) on PATH, or PYTHON=<executable>.
// Exit code 1 when the results differ.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadPyodide, version } from "pyodide";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const webFiles = join(root, "web/public/py");
const workDir = join(root, "output/pyodide-smoke");
const cacheDir = join(workDir, "cache");
const python = process.env.PYTHON ?? "python";
const networkx = `https://cdn.jsdelivr.net/pyodide/v${version}/full/networkx-3.6.1-py3-none-any.whl`;

const t0 = performance.now();
const lap = (label, since) => console.log(`${label.padEnd(24)}${((performance.now() - since) / 1000).toFixed(1)} s`);

mkdirSync(cacheDir, { recursive: true });

// 1. native result
let t = performance.now();
const native = spawnSync(python, [join(root, "web/scripts/pyodide_smoke_expected.py"), workDir], {
  cwd: root,
  stdio: ["ignore", "inherit", "inherit"],
});
if (native.status !== 0) {
  console.error("The native step failed (is the python environment active?)");
  process.exit(2);
}
lap("native plan + combine", t);
const profileText = readFileSync(join(workDir, "profile.json"), "utf8");
const expected = readFileSync(join(workDir, "expected.json"), "utf8");
const expectedCombine = readFileSync(join(workDir, "expected_combine.json"), "utf8");
const exampleText = readFileSync(join(root, "web/tests/fixtures/example.farm-profile.json"), "utf8");

// 2. Pyodide
t = performance.now();
const pyodide = await loadPyodide({ packageCacheDir: cacheDir });
lap(`pyodide ${version} ready`, t);
t = performance.now();
await pyodide.loadPackage(["numpy", "scipy", "pydantic", networkx]);
lap("packages", t);
t = performance.now();
const zip = readFileSync(join(webFiles, "core.zip"));
pyodide.unpackArchive(new Uint8Array(zip.buffer, zip.byteOffset, zip.byteLength), "zip"); // not a Buffer
pyodide.globals.set("bundle_text", readFileSync(join(webFiles, "data_bundle.json"), "utf8"));
pyodide.globals.set("profile_text", profileText);
pyodide.globals.set("example_text", exampleText);
pyodide.runPython(`
import json
from src.api.browser import combine_farm_profile, plan_farm_profile
_bundle = json.loads(bundle_text)
`);
lap("core + bundle", t);
t = performance.now();
const actual = pyodide.runPython("json.dumps(plan_farm_profile(_bundle, json.loads(profile_text)))");
lap("plan (first run)", t);
t = performance.now();
pyodide.runPython("json.dumps(plan_farm_profile(_bundle, json.loads(profile_text)))");
lap("plan (warm)", t);
t = performance.now();
const actualCombine = pyodide.runPython("json.dumps(combine_farm_profile(_bundle, json.loads(example_text)))");
lap("combine (warm)", t);
lap("total", t0);

// 3. compare
function same(name, got, want) {
  if (got === want) {
    console.log(`${name}: IDENTICAL (${want.length} characters)`);
    return true;
  }
  let i = 0;
  while (got[i] === want[i]) i++;
  console.error(`${name}: DIFFERENT at character ${i}:`);
  console.error(`  native:  ...${want.slice(Math.max(0, i - 60), i + 80)}`);
  console.error(`  pyodide: ...${got.slice(Math.max(0, i - 60), i + 80)}`);
  return false;
}
const plansMatch = same("plan", actual, expected);
const layoutsMatch = same("combine", actualCombine, expectedCombine);
process.exit(plansMatch && layoutsMatch ? 0 : 1);
