<script lang="ts">
  import {
    isStereo,
    nameFor,
    outputMuted,
    outputVolume,
    selectSource,
    setNames,
    setOutputVolume,
    setStereo,
    toggleOutputMute,
  } from "$lib/actions.svelte";
  import DeviceIcon from "$lib/components/app/DeviceIcon.svelte";
  import GainSlider from "$lib/components/audio/GainSlider.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import NameField from "$lib/components/audio/NameField.svelte";
  import SourceSelect from "$lib/components/audio/SourceSelect.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { OUT_GAIN } from "$lib/config";
  import { t, type MessageKey } from "$lib/i18n/index.svelte";
  import { freeMixCount, groupSource, layout, outputDefs, outputGroups, type OutputDef, type OutputGroup, type OutputKind } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";

  /** Routing as a table: one row per output with its source, grouped like the device. */
  const SECTIONS: { kind: OutputKind; title: MessageKey }[] = [
    { kind: "monitor", title: "c2.section.main" },
    { kind: "analogue", title: "c2.section.analogue" },
    { kind: "digital", title: "c2.section.digital" },
    { kind: "loopback", title: "c2.section.loopback" },
  ];

  const defs = $derived(outputDefs(device.ctls, device.app));
  const L = $derived(layout(device.ctls));
  const freeMixes = $derived(freeMixCount(device.ctls));
</script>

{#snippet row(def: OutputDef, g: OutputGroup, first: boolean)}
  {const src = $derived(groupSource(device.ctls, g))}
  {const vol = $derived(outputVolume(g))}
  <div class="grid grid-cols-subgrid items-center gap-x-3 border-t px-3 py-1.5 first:border-t-0 [grid-column:1/-1]" role="group" aria-label={g.label}>
    <div>
      {#if first}
        <Toggle
          variant="solid"
          size="sm"
          class="w-9"
          bind:pressed={() => isStereo(def), (on) => setStereo(def, on)}
          aria-label={t("output.stereo")}
          {...help(t("output.stereo"))}
        >
          <DeviceIcon name={def.icon} class="h-4" />
        </Toggle>
      {/if}
    </div>
    <span class="truncate">{g.label}</span>
    <NameField value={nameFor(g.nameKeys)} placeholder={t("name.placeholder")} label={g.label} onsave={(n) => setNames(g.nameKeys, n)} />
    <SourceSelect
      channels={g.sinks.length as 1 | 2}
      source={src}
      layout={L}
      canMix={src.type === "mix" || freeMixes > 0 || g.sinks.length === 1}
      onselect={(c) => selectSource(g, c)}
    />
    <div>
      {#if vol.available}
        <GainSlider
          db={vol.db}
          maxDb={OUT_GAIN.max}
          minDb={OUT_GAIN.min}
          disabled={vol.hw}
          label={t("output.volume", { name: g.label })}
          onchange={(db) => setOutputVolume(g, db)}
        />
      {/if}
    </div>
    <Toggle
      variant="mute"
      size="sm"
      class="w-7"
      bind:pressed={() => outputMuted(g), () => toggleOutputMute(g)}
      aria-label={t("output.mute", { name: g.label })}
      {...help(vol.hw ? t("output.mute.hw") : t("output.mute", { name: g.label }))}>M</Toggle
    >
    <div class="flex flex-col gap-0.5">
      {#each g.meters as m (m)}<LevelMeter index={m} orientation="horizontal" />{/each}
    </div>
  </div>
{/snippet}

<div class="flex min-h-0 min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-3.5" data-accent="routing">
  {#each SECTIONS as sec (sec.kind)}
    {const list = $derived(defs.filter((d) => d.kind === sec.kind))}
    {#if list.length}
      <section class="flex flex-col gap-1.5" aria-label={t(sec.title)}>
        <h2 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{t(sec.title)}</h2>
        <div class="bg-card grid grid-cols-[auto_minmax(8rem,1fr)_minmax(7rem,10rem)_minmax(9rem,12rem)_minmax(8rem,1fr)_auto_5rem] rounded-md border">
          {#each list as def (def.id)}
            {#each outputGroups(def, isStereo(def)) as g, i (g.key)}
              {@render row(def, g, i === 0)}
            {/each}
          {/each}
        </div>
      </section>
    {/if}
  {/each}
</div>
