<script lang="ts">
  import { ui } from "$lib/ui-state.svelte";
  import { isStereo } from "$lib/actions.svelte";
  import OutputCard from "$lib/components/audio/OutputCard.svelte";
  import { t } from "$lib/i18n/index.svelte";
  import { outputDefs, outputGroups } from "$lib/model/routing";
  import RowsIcon from "@lucide/svelte/icons/rows-3";
  import { Toggle } from "$lib/components/ui/toggle";
  import { settings } from "$lib/settings.svelte";
  import { device, help } from "$lib/store.svelte";
  import Mixer from "./Mixer.svelte";

  let selected = $state<string | null>(ui.startOutput ?? "out1");
  const defs = $derived(outputDefs(device.ctls, device.app));
  const groups = $derived(defs.flatMap((d) => outputGroups(d, isStereo(d))));
  // keep a valid selection when stereo/mono or loopbacks change
  const group = $derived(groups.find((g) => g.key === selected) ?? groups.find((g) => selected?.startsWith(g.key)) ?? null);
</script>

{#if !defs.length}
  <div class="text-muted-foreground grid h-full flex-1 place-content-center p-6 text-center">
    <p class="max-w-md">{t("routing.noMixer")}</p>
  </div>
{:else}
<div class="flex h-full min-w-0 flex-1 gap-3.5 p-3.5" data-accent="routing">
  <div class="flex w-(--outputs-w) flex-none flex-col gap-1.5">
    <div class="flex items-center justify-between gap-2">
      <h2 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{t("routing.outputs")}</h2>
      <Toggle
        variant="solid"
        size="sm"
        class="h-6 gap-1 px-1.5 text-[0.6875rem]"
        bind:pressed={() => settings.value.compactOutputs, (on) => settings.set("compactOutputs", on)}
        {...help(t("routing.compact.help"))}
      >
        <RowsIcon data-icon="inline-start" />
        {t("routing.compact")}
      </Toggle>
    </div>
    <div class="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pe-1">
      {#each defs as d (d.id)}
        <OutputCard def={d} selected={group?.key ?? null} compact={settings.value.compactOutputs} onselect={(k) => (selected = k)} />
      {/each}
    </div>
  </div>
  <Mixer {group} />
</div>
{/if}
