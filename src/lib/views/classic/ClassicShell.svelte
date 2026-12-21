<script lang="ts">
  import StatusBar from "$lib/components/app/StatusBar.svelte";
  import TopBar from "$lib/components/app/TopBar.svelte";
  import Patchbay from "$lib/views/patchbay/Patchbay.svelte";
  import SettingsPanel from "$lib/views/settings/SettingsPanel.svelte";
  import { ui } from "$lib/ui-state.svelte";
  import type { Snippet } from "svelte";
  import InputSettings from "./InputSettings.svelte";
  import OutputRouting from "./OutputRouting.svelte";

  /** Layout of the classic view mode: top bar with tabs, content, status bar. */
  let { fallback }: { fallback: Snippet | null } = $props();
</script>

<div class="grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto]">
  <TopBar />
  <main class="flex min-h-0 overflow-hidden">
    {#if fallback}
      {@render fallback()}
    {:else if ui.view === "inputs"}
      <InputSettings />
    {:else if ui.view === "patchbay"}
      <Patchbay />
    {:else}
      <OutputRouting />
    {/if}
    {#if ui.settingsOpen}<SettingsPanel class="border-s" />{/if}
  </main>
  <StatusBar />
</div>
