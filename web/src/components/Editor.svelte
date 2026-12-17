<script lang="ts">
  // The farm editor (v3.0 skeleton): pick a farm profile of this browser, see its layout on
  // its map, and unlock or lock plots by click or keyboard. A toggle is written to the
  // profile's profile_map.unlocked in IndexedDB at once, then the layout is planned again
  // (ProfileLayout). Client-only: the profile id comes from the query (?id=).
  import { onMount } from "svelte";
  import { content, fill, localePath, type Lang } from "../i18n";
  import { url } from "../paths";
  import ProfileLayout from "./ProfileLayout.svelte";
  import Icon from "./Icon.svelte";
  import {
    isBasePlot,
    isUnlocked,
    plotName,
    sortPlots,
    toggleUnlocked,
    type Plot,
    type PlotView,
  } from "../editor/core";
  import type { Bounds } from "../profiles/check";
  import { createProfileStore, type StoredProfile } from "../profiles/store";
  import type { FarmProfile } from "../profiles/types";

  interface Props {
    lang: Lang;
    /** the plots of the shared base map (data/base_map.json `expansions`) */
    plots: Plot[];
  }
  let { lang, plots }: Props = $props();
  const c = $derived(content(lang));
  const ed = $derived(c.editor);
  const farms = $derived(localePath(lang, "profiles/"));

  type Status = "loading" | "none" | "unknown" | "error" | "ready";
  let status = $state<Status>("loading");
  let errorText = $state("");
  let records = $state<StoredProfile[]>([]);
  let record = $state<StoredProfile | null>(null);
  let bounds = $state<Bounds | null>(null);
  let message = $state("");
  let selectedId = $state("");

  const store = createProfileStore();
  const ordered = $derived(sortPlots(plots));
  const byId = $derived(new Map(plots.map((p) => [p.id, p])));

  /** Shows profile *id* (or the unknown state) and keeps it in the address bar. */
  function choose(id: string) {
    selectedId = id;
    message = "";
    const params = new URLSearchParams(location.search);
    params.set("id", id);
    history.replaceState(null, "", `${location.pathname}?${params}`);
    record = records.find((r) => r.id === id) ?? null;
    status = record ? "ready" : "unknown";
    // the active id is only a convenience: a failed write is ignored
    if (record) store.setActiveId(id).catch(() => {});
  }

  onMount(() => {
    (async () => {
      const response = await fetch(url("py/defaults.json"));
      if (!response.ok) throw new Error(`py/defaults.json: HTTP ${response.status}`);
      bounds = (await response.json()) as Bounds;
      records = await store.list();
      if (records.length === 0) {
        status = "none";
        return;
      }
      const asked = new URLSearchParams(location.search).get("id");
      const active = await store.getActiveId();
      const fallback = records.find((r) => r.id === active)?.id ?? records[0].id;
      // an empty ?id= counts as none
      choose(asked || fallback);
    })().catch((error: unknown) => {
      errorText = error instanceof Error ? error.message : String(error);
      status = "error";
    });
  });

  const plotViews = $derived.by((): PlotView[] => {
    if (!record) return [];
    const map = record.profile.profile_map;
    return ordered.map((p) => ({
      id: p.id,
      name: plotName(p),
      cells: p.cells,
      unlocked: isUnlocked(p, map),
      base: isBasePlot(p),
    }));
  });

  // toggles run one after another: each starts from the profile the previous one saved
  let queue: Promise<void> = Promise.resolve();

  function toggle(id: string): Promise<void> {
    queue = queue.then(() => toggleNow(id));
    return queue;
  }

  async function toggleNow(id: string) {
    const plot = byId.get(id);
    if (!record || !plot || isBasePlot(plot)) return;
    // a plain copy: IndexedDB cannot clone the reactive proxy of the state
    const current = $state.snapshot(record.profile) as FarmProfile;
    const profile = { ...current, profile_map: toggleUnlocked(current.profile_map, plot) };
    try {
      const saved = await store.put(record.id, profile);
      records = records.map((r) => (r.id === saved.id ? saved : r));
      record = saved;
      message = fill(isUnlocked(plot, profile.profile_map) ? ed.unlockedNow : ed.lockedNow, { plot: plotName(plot) });
    } catch (error: unknown) {
      message = fill(ed.saveError, { error: error instanceof Error ? error.message : String(error) });
    }
  }
</script>

<section class="card p-5 sm:p-6">
  <h1 class="text-3xl sm:text-4xl">
    <span class="text-gradient">{ed.title}</span>
  </h1>
  <p class="mt-3 max-w-3xl">{ed.intro}</p>
  {#if records.length > 0}
    <div class="mt-4 flex flex-wrap items-end gap-3">
      <label class="flex flex-col gap-1">
        <span class="text-sm font-semibold">{ed.picker}</span>
        <select
          class="field editor-select"
          data-testid="profile-picker"
          value={selectedId}
          onchange={(e) => choose((e.currentTarget as HTMLSelectElement).value)}
        >
          {#if status === "unknown"}<option value={selectedId} disabled>?</option>{/if}
          {#each records as r (r.id)}
            <option value={r.id}>{r.profile.name ?? r.id}</option>
          {/each}
        </select>
      </label>
      <a class="btn btn-ghost" href={farms} data-testid="manage-farms">{ed.manage}</a>
    </div>
  {/if}
</section>

<p class="muted mt-4 min-h-6 text-sm" role="status" data-testid="editor-message">{message}</p>

{#if status === "loading"}
  <section class="card mt-8 p-4 sm:p-6" aria-live="polite" data-testid="editor-loading">
    <p class="muted flex items-center gap-2" role="status">
      <span class="inline-flex animate-spin motion-reduce:animate-none"><Icon name="loader-circle" size={18} /></span>
      {ed.loading}
    </p>
  </section>
{:else if status === "none" || status === "unknown"}
  <section class="card mt-8 p-4 sm:p-6" data-testid="editor-empty">
    <p>{status === "none" ? ed.none : ed.unknownId}</p>
    <p class="mt-3">
      <a class="btn btn-primary" href={farms}>{status === "none" ? ed.create : ed.manage}</a>
    </p>
  </section>
{:else if status === "error"}
  <section class="card mt-8 p-4 sm:p-6" role="alert" data-testid="editor-error">
    <p class="warning flex items-start gap-2">
      <Icon name="circle-alert" size={20} /><span>{fill(c.farmLayout.error, { error: errorText })}</span>
    </p>
  </section>
{:else if status === "ready" && record && bounds}
  {#key record.id}
    <ProfileLayout {lang} profile={record.profile} {bounds} plots={plotViews} onPlotToggle={toggle} />
  {/key}
{/if}

<style>
  .editor-select {
    min-height: 2.75rem; /* 44 CSS px touch target */
    min-width: 14rem;
    max-width: 100%;
  }
</style>
