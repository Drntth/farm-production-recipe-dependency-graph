<script lang="ts">
  // The layout view of one farm profile (v2.6, D3): the id comes from the query
  // (?id=), the profile is loaded from the browser store and checked (profile check);
  // an invalid profile is not planned and the fields are listed. The layout comes from
  // the Pyodide worker (combineFarmProfile). Client-only: the page reads the query.
  import { onMount } from "svelte";
  import { content, fill, localePath, number, type Lang } from "../i18n";
  import { url } from "../paths";
  import FarmView from "./FarmView.svelte";
  import Icon from "./Icon.svelte";
  import { exportJson } from "../profiles/profile";
  import { checkProfile, ruleMessage, type Bounds, type FieldError } from "../profiles/check";
  import { createProfileStore } from "../profiles/store";
  import { translateWarning } from "../profiles/warnings";
  import { combineFarmProfile, onProgress, type CombineResult, type Progress } from "../worker/client";

  interface Props {
    lang: Lang;
  }
  let { lang }: Props = $props();
  const c = $derived(content(lang));
  const t = $derived(c.farmLayout);
  const lv = $derived(c.level);
  const back = $derived(localePath(lang, "profiles/"));

  type Status = "loading" | "noId" | "unknown" | "invalid" | "error" | "ready";
  let status = $state<Status>("loading");
  let errorText = $state("");
  let name = $state("");
  let invalid = $state<FieldError[]>([]);
  let bounds = $state<Bounds | null>(null);
  let result = $state<CombineResult | null>(null);
  let progress = $state<Progress | null>(null);
  let warnings = $state<string[]>([]);

  const locale = $derived(lang === "hu" ? "hu-HU" : "en-GB");

  // a field of an invalid profile, by its name (the path stays when unknown)
  const PLAYER_NAMES: Record<string, string> = {
    barn_capacity: c.profiles.barn,
    silo_capacity: c.profiles.silo,
    fields_owned: c.profiles.fields,
    fishing_spots_unlocked: c.profiles.fishing,
  };
  function labelOf(path: string): string {
    if (path === "player.level") return c.profiles.level;
    if (path === "planner.production.login_window.logins") return c.profiles.logins;
    const [head, id, field] = path.split(".");
    if (head === "locations") {
      const location = bounds?.locations[id]?.name ?? id;
      return `${location}: ${c.profiles.fieldNames[field as keyof typeof c.profiles.fieldNames] ?? field}`;
    }
    return PLAYER_NAMES[id] ?? path;
  }

  onMount(() => {
    const off = onProgress((p) => (progress = p));
    (async () => {
      const id = new URLSearchParams(location.search).get("id");
      if (!id) {
        status = "noId";
        return;
      }
      const response = await fetch(url("py/defaults.json"));
      if (!response.ok) throw new Error(`py/defaults.json: HTTP ${response.status}`);
      bounds = (await response.json()) as Bounds;
      const record = await createProfileStore().get(id);
      if (!record) {
        status = "unknown";
        return;
      }
      name = record.profile.name ?? "?";
      const errors = checkProfile(record.profile, bounds);
      if (errors.length > 0) {
        invalid = errors;
        status = "invalid";
        return;
      }
      const out = await combineFarmProfile(JSON.parse(exportJson(record.profile)));
      result = out;
      warnings = [...new Set([...out.result.warnings, ...out.warnings])];
      status = "ready";
    })().catch((error: unknown) => {
      errorText = error instanceof Error ? error.message : String(error);
      status = "error";
    });
    return () => off();
  });

  const noteNames = $derived({
    location: (id: string) => bounds?.locations[id]?.name ?? id,
    storage: (key: string) => (key === "barn_capacity" ? c.profiles.barn : c.profiles.silo),
  });
  const comb = $derived(result?.result);
  const labels = $derived({
    map: fill(t.mapAlt, { name }),
    hint: lv.mapHint,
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
  });
</script>

<section class="card p-5 sm:p-6">
  <h1 class="text-3xl sm:text-4xl">
    <span class="text-gradient">{t.title}</span>
  </h1>
  <p class="mt-3 max-w-3xl">{t.intro}</p>
  <p class="mt-4"><a class="btn btn-ghost" href={back} data-testid="back-to-farms">{t.back}</a></p>
</section>

{#if status === "loading"}
  <section class="card mt-8 p-4 sm:p-6" aria-live="polite" data-testid="layout-loading">
    <p class="muted flex items-center gap-2" role="status">
      <span class="inline-flex animate-spin motion-reduce:animate-none"><Icon name="loader-circle" size={18} /></span>
      {t.calculating}
      {#if progress}{fill(c.profiles.loading, { stage: c.profiles.stages[progress.stage] })}{/if}
    </p>
  </section>
{:else if status === "noId" || status === "unknown"}
  <section class="card mt-8 p-4 sm:p-6" data-testid="layout-empty">
    <p>{status === "noId" ? t.noId : t.unknownId}</p>
    <p class="mt-3"><a class="btn btn-primary" href={back}>{t.back}</a></p>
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
      <div>
        <dt class="muted text-sm">{t.logins}</dt>
        <dd class="text-xl font-semibold">{number(comb.summary.logins_per_day, lang)}</dd>
      </div>
    </dl>
  </section>

  <div class="mt-8">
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
