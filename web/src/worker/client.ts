// Page side of the planner worker: created on the first call.
import type { CombineResult, PlanResult, Progress, WorkerRequest, WorkerResponse } from "./messages";

export type { CombineResult, PlanResult, Progress, WorkerRequest, WorkerResponse } from "./messages";

interface Pending {
  // a `plan` request gets a PlanResult, a `combine` request a CombineResult
  resolve: (value: never) => void;
  reject: (reason: Error) => void;
}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<number, Pending>();
const progressListeners = new Set<(progress: Progress) => void>();
let ready = false;
// worker start → `ready`: the Pyodide load time of the first call
let startedAt = 0;
let loadSeconds: number | null = null;
let readyWaiters: Array<{ resolve: () => void; reject: (reason: Error) => void }> = [];

function handle(message: WorkerResponse): void {
  switch (message.type) {
    case "progress":
      progressListeners.forEach((listener) => listener(message));
      break;
    case "ready":
      ready = true;
      loadSeconds = (performance.now() - startedAt) / 1000;
      readyWaiters.forEach((w) => w.resolve());
      readyWaiters = [];
      break;
    case "result":
    case "combined": {
      const { id, type: _type, ...result } = message;
      (pending.get(id)?.resolve as ((value: typeof result) => void) | undefined)?.(result);
      pending.delete(id);
      break;
    }
    case "error":
      if (message.id === null) {
        // the start failed: fail every waiting request; the next call retries
        pending.forEach((p) => p.reject(new Error(message.message)));
        pending.clear();
        readyWaiters.forEach((w) => w.reject(new Error(message.message)));
        readyWaiters = [];
        worker?.terminate();
        worker = null;
      } else {
        pending.get(message.id)?.reject(new Error(message.message));
        pending.delete(message.id);
      }
      break;
  }
}

function getWorker(): Worker {
  if (!worker) {
    startedAt = performance.now();
    worker = new Worker(new URL("./planner.worker.ts", import.meta.url), {
      type: "module",
    });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => handle(event.data);
  }
  return worker;
}

/** Seconds from the worker start to a loaded Pyodide; null until it is loaded. */
export function loadTime(): number | null {
  return loadSeconds;
}

/** Subscribe to the loading progress; returns the unsubscribe function. */
export function onProgress(listener: (progress: Progress) => void): () => void {
  progressListeners.add(listener);
  return () => progressListeners.delete(listener);
}

/** Start loading Pyodide (also done by the first `planFarmProfile`). */
export function warmUp(): Promise<void> {
  if (ready) return Promise.resolve();
  const waiting = new Promise<void>((resolve, reject) => readyWaiters.push({ resolve, reject }));
  getWorker().postMessage({ type: "init" } satisfies WorkerRequest);
  return waiting;
}

function request<T>(type: "plan" | "combine", profile: unknown): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve: resolve as (value: never) => void, reject });
    getWorker().postMessage({ type, id, profile } satisfies WorkerRequest);
  });
}

/** Production plan of a farm profile JSON object; rejects with the Python error. */
export function planFarmProfile(profile: unknown): Promise<PlanResult> {
  return request<PlanResult>("plan", profile);
}

declare global {
  // set only by the offline Playwright tests (`addInitScript`): the result of
  // the example profile, so the layout view is tested without Pyodide
  var __combineFixture: CombineResult | undefined;
}

/** Layout and combined plan of a farm profile JSON object; rejects with the Python error. */
export function combineFarmProfile(profile: unknown): Promise<CombineResult> {
  const fixture = globalThis.__combineFixture;
  if (fixture) return Promise.resolve(structuredClone(fixture));
  return request<CombineResult>("combine", profile);
}
