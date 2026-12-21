<script lang="ts">
  import {
    getBool,
    isStereo,
    nameFor,
    outputMuted,
    outputVolume,
    selectSource,
    setBool,
    setNames,
    setOutputVolume,
    setStereo,
    toggleOutputMute,
  } from "$lib/actions.svelte";
  import DeviceIcon from "$lib/components/app/DeviceIcon.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { OUT_GAIN } from "$lib/config";
  import { t, type MessageKey } from "$lib/i18n/index.svelte";
  import { N, freeMixCount, groupSource, layout, outputGroups, type OutputDef, type OutputGroup } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";
  import Fader from "./Fader.svelte";
  import LevelMeter from "./LevelMeter.svelte";
  import NameField from "./NameField.svelte";
  import SourceSelect from "./SourceSelect.svelte";

  let {
    def,
    selected,
    onselect,
    compact = false,
    class: className,
  }: {
    def: OutputDef;
    selected: string | null;
    onselect: (key: string) => void;
    /** icon beside the name, shorter fader: less height per output */
    compact?: boolean;
    class?: string;
  } = $props();

  const stereo = $derived(isStereo(def));
  const groups = $derived(outputGroups(def, stereo));
  const L = $derived(layout(device.ctls));
  const freeMixes = $derived(freeMixCount(device.ctls));
  const active = $derived(groups.some((g) => g.key === selected));

  const kindHelp: Record<OutputDef["kind"], MessageKey> = {
    monitor: "output.help.monitor",
    analogue: "output.help.analogue",
    digital: "output.help.digital",
    loopback: "output.help.loopback",
  };
  const cell = "h-6.5 rounded-none border-0 border-t text-[0.6875rem] font-semibold tracking-wide not-first:border-s";
</script>

{#snippet channel(g: OutputGroup, i: number)}
  {const src = $derived(groupSource(device.ctls, g))}
  {const vol = $derived(outputVolume(g))}
  {const isSel = $derived(selected === g.key)}
  <div class={cn("relative flex gap-2.5", compact ? "p-2" : "p-2.5", isSel && "bg-background")}>
    <!-- the whole channel area selects the output; the controls sit on top of it -->
    <button
      type="button"
      class="focus-visible:ring-ring absolute inset-0 outline-none focus-visible:ring-2 focus-visible:ring-inset"
      aria-pressed={isSel}
      aria-label={t("output.select", { name: g.label })}
      onclick={() => onselect(g.key)}
      {...help(t(kindHelp[def.kind]))}
    ></button>
    <div class={cn("relative flex gap-1", compact ? "h-20" : "h-27.5")}>
      <div class="flex gap-0.5">
        {#each g.meters as m (m)}<LevelMeter index={m} />{/each}
      </div>
      {#if vol.available}
        <Fader
          db={vol.db}
          maxDb={OUT_GAIN.max}
          minDb={OUT_GAIN.min}
          hw={vol.hw}
          marks={OUT_GAIN.marks}
          label={t("output.volume", { name: g.label })}
          onchange={(db) => setOutputVolume(g, db)}
        />
      {/if}
    </div>
    <div class={cn("pointer-events-none relative flex min-w-0 flex-1 flex-col items-center justify-end", compact ? "gap-1" : "gap-1.5")}>
      {#if compact}
        <div class="flex w-full min-w-0 items-center justify-center gap-1.5">
          <DeviceIcon name={def.icon} class="h-4.5 flex-none" />
          <span class="truncate text-xs">{g.label}</span>
          {#if def.kind === "loopback"}
            <span class="text-subtle-foreground flex-none text-[0.625rem]">{def.sinks.map((s) => +s.slice(4, 6)).join("/")}</span>
          {/if}
        </div>
      {:else}
        {#if i === 0}<DeviceIcon name={def.icon} class={cn(def.icon === "speakers" && "h-7.5")} />{/if}
        <div class="text-xs">{g.label}</div>
      {/if}
      <NameField
        class="pointer-events-auto"
        value={nameFor(g.nameKeys)}
        placeholder={t("name.placeholder")}
        label={g.label}
        onsave={(n) => setNames(g.nameKeys, n)}
      />
      {#if def.kind === "loopback" && !compact}
        <div class="text-subtle-foreground text-[0.625rem]">{t("output.pcmInput", { channels: def.sinks.map((s) => +s.slice(4, 6)).join(" / ") })}</div>
      {/if}
      <SourceSelect
        class="pointer-events-auto"
        channels={g.sinks.length as 1 | 2}
        source={src}
        layout={L}
        canMix={src.type === "mix" || freeMixes > 0 || g.sinks.length === 1}
        onselect={(c) => {
          selectSource(g, c);
          onselect(g.key);
        }}
      />
    </div>
  </div>
  <div class="relative grid grid-cols-3">
    <Toggle
      variant="solid"
      class={cell}
      bind:pressed={() => outputMuted(g), () => toggleOutputMute(g)}
      {...help(vol.hw ? t("output.mute.hw") : t("output.mute", { name: g.label }))}>MUTE</Toggle
    >
    {#if def.kind === "monitor" && i === 0}
      <Toggle
        variant="solid"
        class={cell}
        bind:pressed={() => getBool(N.dim), (on) => setBool(N.dim, on)}
        disabled={!vol.hw}
        {...help(t("output.dim"))}>DIM</Toggle
      >
    {:else}
      <span class="bg-secondary border-s border-t"></span>
    {/if}
    {#if i === groups.length - 1}
      <Toggle variant="solid" class={cell} bind:pressed={() => stereo, (on) => setStereo(def, on)} {...help(t("output.stereo"))}
        >STEREO</Toggle
      >
    {:else}
      <span class="bg-secondary border-s border-t"></span>
    {/if}
  </div>
{/snippet}

<section
  class={cn("bg-card flex-none overflow-hidden rounded-md border", active && "border-foreground", className)}
  aria-label={def.label}
>
  {#each groups as g, i (g.key)}
    {@render channel(g, i)}
  {/each}
</section>
