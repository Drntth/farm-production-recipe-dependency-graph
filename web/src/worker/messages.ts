// Messages between the page and the planner worker (`client.ts`).
import type { Combined, ProfileMapView } from "../data";

/** The `combined_plan` outcome of one farm profile (Python: `combine_farm_profile`). */
export interface CombineResult {
  /** The `combined.json` payload (`Combined` in `../data.ts`). */
  result: Combined;
  /** The farm view of the profile's map. */
  map: ProfileMapView;
  /** Warnings logged while planning, `"<logger>: <message>"`. */
  warnings: string[];
}

/** `init` starts loading Pyodide (answered by `ready`); `profile` is a farm profile JSON object. */
export type WorkerRequest = { type: "init" } | { type: "combine"; id: number; profile: unknown };

export interface Progress {
  type: "progress";
  stage: "runtime" | "packages" | "core";
  fraction: number;
}

export type WorkerResponse =
  | Progress
  | { type: "ready" }
  | ({ type: "combined"; id: number } & CombineResult)
  /** `id` null: the start failed (no request to answer). */
  | { type: "error"; id: number | null; message: string };
