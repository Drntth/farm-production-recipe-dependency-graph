<script lang="ts">
  // The layout of one farm profile (v2.6, the editor's map since v3.0): the profile is
  // checked first (profile check); an invalid one is not planned and its fields are listed.
  // The layout comes from the Pyodide worker (combineFarmProfile) and is drawn by FarmView
  // with the plots of the base map. A new `profile` (a plot toggled, another profile picked)
  // is planned again; the old layout stays visible until the new one is ready.
  import { untrack } from "svelte";
  import { content, fill, localePath, type Lang } from "../i18n";
  import FarmView from "./FarmView.svelte";
  import Icon from "./Icon.svelte";
  import type { PlotView } from "../editor/core";
  import { exportJson } from "../profiles/profile";
  import { checkProfile, ruleMessage, type Bounds, type FieldError } from "../profiles/check";
  import type { FarmProfile } from "../profiles/types";
  import { NOTE_PATTERNS, translateWarning } from "../profiles/warnings";
  import { combineFarmProfile, onProgress, type CombineResult, type Progress } from "../worker/client";

  interface Props {
    lang: Lang;
    profile: FarmProfile;
    /** the value bounds of the profile check (py/defaults.json) */
    bounds: Bounds;
    /** plots drawn on the map; none: a plain layout view */
    plots?: PlotView[];
    onPlotToggle?: (id: string) => void;
  }
  let { lang, profile, bounds, plots = [], onPlotToggle }: Props = $props();
  const c = $derived(content(lang));
  const t = $derived(c.farmLayout);
  const ed = $derived(c.editor);
  const lv = $derived(c.level);
  const back = $derived(localePath(lang, "profiles/"));

  type Status = "loading" | "invalid" | "error" | "ready";
  let status = $state<Status>("loading");
  let busy = $state(false);
  let errorText = $state("");
  let invalid = $state<FieldError[]>([]);
  let result = $state<CombineResult | null>(null);
  let progress = $state<Progress | null>(null);
  let warnings = $state<string[]>([]);
  const name = $derived(profile.name ?? "?");

  const locale = $derived(lang === "hu" ? "hu-HU" : "en-GB");

  // a field of an invalid profile, by its name (checkProfile reports level, fields and
  // copies only, v3.0); an unknown path stays as it is
  function labelOf(path: string): string {
    if (path === "player.level") return c.profiles.level;
    if (path === "player.fields_owned") return c.profiles.fields;
    const [head, id, field] = path.split(".");
    if (head === "locations") {
      const location = bounds.locations[id]?.name ?? id;
      return `${location}: ${c.profiles.fieldNames[field as keyof typeof c.profiles.fieldNames] ?? field}`;
    }
    return path;
  }

  // notes about settings the v3.0 form no longer has (barn, silo): a new profile leaves them
  // unset, so they would always show; the layout does not depend on them
  const HIDDEN_NOTES = NOTE_PATTERNS.filter(([key]) => key === "storageNotSet" || key === "siloFull").map(
    ([, pattern]) => pattern,
  );
  const shownNote = (note: string) => {
    const message = note.replace(/^src\.[a-z_.]+: /, ""); // "<logger>: <message>"
    return !HIDDEN_NOTES.some((pattern) => pattern.test(message));
  };

  $effect(() => onProgress((p) => (progress = p)));

  // only the latest request may show its result: a toggle during a calculation plans again
  let run = 0;
  async function plan(p: FarmProfile) {
    const mine = ++run;
    const errors = checkProfile(p, bounds);
    if (errors.length > 0) {
      invalid = errors;
      status = "invalid";
      return;
    }
    busy = status === "ready";
    try {
      const out = await combineFarmProfile(JSON.parse(exportJson(p)));
      if (mine !== run) return;
      result = out;
      warnings = [...new Set([...out.result.warnings, ...out.warnings])].filter(shownNote);
      status = "ready";
    } catch (error: unknown) {
      if (mine !== run) return;
      errorText = error instanceof Error ? error.message : String(error);
      status = "error";
    } finally {
      if (mine === run) busy = false;
    }
  }
  $effect(() => {
    const p = profile;
    untrack(() => plan(p));
  });

  const noteNames = $derived({
    location: (id: string) => bounds.locations[id]?.name ?? id,
    storage: (key: string) => key,
  });
  const comb = $derived(result?.result);
  const unlockedCount = $derived(plots.filter((p) => p.unlocked).length);
  const labels = $derived({
    map: fill(t.mapAlt, { name }),
    hint: plots.length > 0 && onPlotToggle ? `${lv.mapHint} ${ed.plotsHint}` : lv.mapHint,
    zoomIn: lv.zoomIn,
    zoomOut: lv.zoomOut,
    reset: lv.resetView,
    reserved: lv.reserved,
    blocks: lv.blocks,
    blockFields: lv.blockFields,
    notPlacedTag: lv.notPlacedTag,
    details: lv.details,
    close: lv.closeDetails,
    busy: lv.busy,
    perHour: lv.perHour,
    reservedCopies: lv.reservedCopies,
    fieldsReserved: lv.fieldsReserved,
    flowsIn: lv.flowsIn,
    flowsOut: lv.flowsOut,
    notPlacedDetail: lv.notPlacedDetail,
    mainPath: lv.mainPath,
    sidePath: lv.sidePath,
    decorationBand: lv.decorationBand,
    designZone: lv.designZone,
    weightedFlow: lv.weightedFlow,
    weightedFlowHint: lv.weightedFlowHint,
    lockedPlot: ed.lockedPlot,
    unlockedPlot: ed.unlockedPlot,
    basePlot: ed.basePlot,
    plotSwitch: ed.plotSwitch,
  });
</script>

{#if status === "loading"}
  <section class="card mt-8 p-4 sm:p-6" aria-live="polite" data-testid="layout-loading">
    <p class="muted flex items-center gap-2" role="status">
      <span class="inline-flex animate-spin motion-reduce:animate-none"><Icon name="loader-circle" size={18} /></span>
      {t.calculating}
      {#if progress}{fill(c.profiles.loading, { stage: c.profiles.stages[progress.stage] })}{/if}
    </p>
  </section>
{:else if status === "error"}
  <section class="card mt-8 p-4 sm:p-6" role="alert" data-testid="layout-error">
    <p class="warning flex items-start gap-2">
      <Icon name="circle-alert" size={20} /><span>{fill(t.error, { error: errorText })}</span>
    </p>
    <p class="mt-3"><a class="btn btn-ghost" href={back}>{t.back}</a></p>
  </section>
{:else if status === "invalid"}
  <section class="card mt-8 p-4 sm:p-6" role="alert" data-testid="layout-invalid">
    <h2 class="section-title text-2xl">{name}</h2>
    <p class="warning mt-3 flex items-start gap-2">
      <Icon name="circle-alert" size={20} /><span>{t.invalid}</span>
    </p>
    <ul class="mt-3 list-disc pl-5">
      {#each invalid as e (e.path)}
        <li>{labelOf(e.path)}: {ruleMessage(e, c.profiles.validation)}</li>
      {/each}
    </ul>
    <p class="mt-3"><a class="btn btn-ghost" href={back}>{t.back}</a></p>
  </section>
{:else if status === "ready" && comb && result}
  <section class="card mt-8 p-4 sm:p-6" aria-labelledby="layout-summary" data-testid="layout-summary">
    <h2 id="layout-summary" class="section-title text-2xl">{t.summary}: {name}</h2>
    <dl class="mt-4 grid gap-3 sm:grid-cols-3">
      <div>
        <dt class="muted text-sm">{t.blocks}</dt>
        <dd class="text-xl font-semibold">{comb.summary.blocks}</dd>
      </div>
      <div>
        <dt class="muted text-sm">{t.notPlaced}</dt>
        <dd class="text-xl font-semibold">{comb.summary.blocks_not_placed.length}</dd>
      </div>
      {#if plots.length > 0}
        <div>
          <dt class="muted text-sm">{ed.unlockedCount}</dt>
          <dd class="text-xl font-semibold" data-testid="unlocked-count">{unlockedCount}</dd>
        </div>
      {/if}
    </dl>
    <p class="muted mt-3 flex min-h-6 items-center gap-2 text-sm" role="status" data-testid="layout-busy">
      {#if busy}
        <span class="inline-flex animate-spin motion-reduce:animate-none"><Icon name="loader-circle" size={16} /></span>
        {t.recalculating}
      {/if}
    </p>
  </section>

  <div class="mt-8" aria-busy={busy}>
    <FarmView
      map={result.map}
      layout={comb.layout.blocks}
      blocks={comb.blocks}
      flows={comb.flow_links}
      {locale}
      {labels}
      design={comb.layout.design ?? null}
      designZones={result.map.design_zones}
      weightedFlowDistance={comb.weighted_flow_distance}
      {plots}
      {onPlotToggle}
    />
  </div>

  {#if warnings.length > 0}
    <details class="card mt-8 p-4 sm:p-6" data-testid="layout-notes">
      <summary class="section-title cursor-pointer text-xl">{fill(t.notes, { n: warnings.length })}</summary>
      <ul class="mt-3 list-disc pl-5">
        {#each warnings as w (w)}<li>{translateWarning(w, c.profiles.notes, noteNames)}</li>{/each}
      </ul>
    </details>
  {/if}
{/if}
