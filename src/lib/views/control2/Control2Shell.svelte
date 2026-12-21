<script lang="ts">
  import EllipsisIcon from "@lucide/svelte/icons/ellipsis";
  import Brand from "$lib/components/app/Brand.svelte";
  import Segmented from "$lib/components/app/Segmented.svelte";
  import SettingsToggle from "$lib/components/app/SettingsToggle.svelte";
  import StatusBar from "$lib/components/app/StatusBar.svelte";
  import SyncStatus from "$lib/components/app/SyncStatus.svelte";
  import { t, type MessageKey } from "$lib/i18n/index.svelte";
  import { mixPairs } from "$lib/model/routing";
  import { device } from "$lib/store.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import InputSettings from "$lib/views/classic/InputSettings.svelte";
  import Patchbay from "$lib/views/patchbay/Patchbay.svelte";
  import SettingsPanel from "$lib/views/settings/SettingsPanel.svelte";
  import type { ViewId } from "$lib/config";
  import type { Snippet } from "svelte";
  import MixerPage from "./MixerPage.svelte";
  import NavRail from "./NavRail.svelte";
  import OutputsColumn from "./OutputsColumn.svelte";
  import RoutingPage from "./RoutingPage.svelte";

  /**
   * Second view mode: navigation rail on the left, the page in the middle,
   * the monitor outputs permanently on the right.
   */
  let { fallback }: { fallback: Snippet | null } = $props();

  const TITLES: Record<ViewId, MessageKey> = {
    inputs: "c2.nav.inputs",
    mixer: "view.mixer",
    routing: "c2.nav.routing",
    patchbay: "view.patchbay",
  };
  const mixes = $derived(mixPairs(device.ctls));
  let mixId = $state(ui.startMix ?? "A");
  const mix = $derived(mixes.find((m) => m.id === mixId) ?? mixes[0]);
</script>

<div class="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto]">
  <div class="flex min-h-0">
    <NavRail />
    <div class="flex min-w-0 flex-1 flex-col">
      <header class="bg-bar flex h-(--topbar-h) flex-none items-center gap-3 border-b px-3.5">
        <h1 class="text-lg font-medium">{t(TITLES[ui.view])}</h1>
        {#if ui.view === "mixer" && !fallback && mix}
          <Segmented
            class="mx-auto"
            itemClass="min-w-16"
            label={t("c2.mix.select")}
            value={mix.id}
            options={mixes.map((m) => ({ value: m.id, label: m.label }))}
            onchange={(v) => (mixId = v)}
          />
        {/if}
        <div class="ms-auto flex items-center gap-3">
          <SyncStatus />
          <Brand compact />
          <SettingsToggle><EllipsisIcon /></SettingsToggle>
        </div>
      </header>
      <main class="flex min-h-0 flex-1 overflow-hidden">
        {#if fallback}
          {@render fallback()}
        {:else if ui.view === "inputs"}
          <InputSettings />
        {:else if ui.view === "mixer" && mix}
          <MixerPage {mix} />
        {:else if ui.view === "patchbay"}
          <Patchbay />
        {:else}
          <RoutingPage />
        {/if}
        {#if ui.settingsOpen}<SettingsPanel class="border-s" />{/if}
      </main>
    </div>
    {#if !fallback}<OutputsColumn />{/if}
  </div>
  <StatusBar />
</div>
