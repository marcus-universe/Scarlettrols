<script lang="ts">
  import XIcon from "@lucide/svelte/icons/x";
  import { nameFor, setNames } from "$lib/actions.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Input } from "$lib/components/ui/input";
  import { Toggle } from "$lib/components/ui/toggle";
  import { MIX_GAIN } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { formatDb, type Strip, type StripMix } from "$lib/model/routing";
  import { help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";
  import Fader from "./Fader.svelte";
  import LevelMeter from "./LevelMeter.svelte";
  import NameField from "./NameField.svelte";
  import PanControl from "./PanControl.svelte";

  let {
    strip,
    mix,
    stereoMix,
    onchange,
    onremove,
    class: className,
  }: {
    strip: Strip;
    mix: StripMix;
    stereoMix: boolean;
    onchange: (patch: Partial<Pick<StripMix, "gain" | "pan" | "mute" | "solo">>) => void;
    /** omit to hide the remove button */
    onremove?: () => void;
    class?: string;
  } = $props();

  let editing = $state(false);
  const name = $derived(strip.label);

  function commitGain(text: string) {
    editing = false;
    const v = text.trim().replace(",", ".");
    if (/^-?(inf|∞)$/i.test(v)) return onchange({ gain: -Infinity });
    const n = Number.parseFloat(v);
    if (Number.isFinite(n)) onchange({ gain: Math.max(MIX_GAIN.min, Math.min(MIX_GAIN.max, n)) });
  }

  const readout = "h-5 w-14.5 px-0 text-center font-mono text-[0.6875rem]";
</script>

<div
  class={cn("bg-surface flex w-(--strip-w) flex-none flex-col items-center overflow-hidden rounded-md border", className)}
  role="group"
  aria-label={name}
>
  <div class="bg-secondary flex h-5.5 w-full justify-end border-b">
    {#if onremove}
      <Button
        variant="ghost"
        size="icon-xs"
        class="h-full rounded-none"
        aria-label={t("strip.remove", { name })}
        onclick={onremove}
        {...help(t("strip.remove.help", { name }))}
      >
        <XIcon />
      </Button>
    {/if}
  </div>
  <div class="grid h-6.5 place-items-center" {...help(stereoMix ? t("strip.pan.help", { name }) : t("strip.pan.mono"))}>
    <PanControl pan={mix.pan} label={t("strip.pan", { name })} disabled={!stereoMix} onchange={(pan) => onchange({ pan })} />
  </div>
  <div class={cn("flex min-h-37.5 flex-1 gap-1.5 pt-1 pb-2", mix.silenced && "opacity-45")} {...help(t("strip.gain.help", { name }))}>
    {#if strip.stereo}<LevelMeter index={strip.meters[0]} />{/if}
    <Fader
      db={mix.gain}
      maxDb={MIX_GAIN.max}
      minDb={MIX_GAIN.min}
      marks={MIX_GAIN.marks}
      label={t("strip.gain", { name })}
      onchange={(gain) => onchange({ gain })}
    />
    <LevelMeter index={strip.meters[strip.meters.length - 1]} />
  </div>
  <div class="pb-1.5">
    {#if editing}
      <!-- svelte-ignore a11y_autofocus -->
      <Input
        class={cn(readout, "border-info")}
        autofocus
        value={Number.isFinite(mix.gain) ? mix.gain.toFixed(1) : "-inf"}
        aria-label={t("strip.gain.edit", { name })}
        onfocus={(e) => e.currentTarget.select()}
        onblur={(e) => commitGain(e.currentTarget.value)}
        onkeydown={(e) => {
          if (e.key === "Enter") commitGain(e.currentTarget.value);
          if (e.key === "Escape") editing = false;
        }}
      />
    {:else}
      <Button
        variant="outline"
        class={cn(readout, "font-normal")}
        aria-label={t("strip.gain.value", { name, db: formatDb(mix.gain) })}
        onclick={() => (editing = true)}
      >
        {formatDb(mix.gain)}
      </Button>
    {/if}
  </div>
  <div class="flex gap-1 pb-1.5">
    <Toggle
      variant="mute"
      size="sm"
      class="w-6.5"
      bind:pressed={() => mix.mute, (mute) => onchange({ mute })}
      aria-label={t("strip.mute", { name })}
      {...help(t("strip.mute", { name }))}>M</Toggle
    >
    <Toggle
      variant="solo"
      size="sm"
      class="w-6.5"
      bind:pressed={() => mix.solo, (solo) => onchange({ solo })}
      aria-label={t("strip.solo", { name })}
      {...help(t("strip.solo", { name }))}>S</Toggle
    >
  </div>
  <div class="flex w-full flex-col gap-0.5 px-1.5 pb-1.5 text-center">
    <NameField
      value={nameFor(strip.nameKeys)}
      placeholder={strip.defaultLabel}
      label={strip.defaultLabel}
      onsave={(n) => setNames(strip.nameKeys, n)}
    />
    {#if strip.label !== strip.defaultLabel}
      <small class="text-subtle-foreground truncate text-[0.5625rem]">{strip.defaultLabel}</small>
    {/if}
  </div>
</div>
