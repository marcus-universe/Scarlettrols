<script lang="ts">
  import { confirm, getBool, getEnum, nameFor, setBool, setEnum, setNames } from "$lib/actions.svelte";
  import Segmented from "$lib/components/app/Segmented.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import NameField from "$lib/components/audio/NameField.svelte";
  import * as Card from "$lib/components/ui/card";
  import { Slider } from "$lib/components/ui/slider";
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { enumSrc, layout, N, srcLabel, valueWrite } from "$lib/model/routing";
  import type { Control } from "$lib/types";
  import { device, help } from "$lib/store.svelte";

  const ctls = device.ctls;
  const L = $derived(layout(ctls));
  const inputs = $derived(L.analogueInputs);
  // shared phantom power switches ("Line In 1-4 Phantom Power"); per-input ones live on the cards
  const phantom = $derived(ctls.all().filter((c) => /^Line In \d+-\d+ Phantom Power Capture Switch$/.test(c.name)));

  // meter of a PCM capture channel (or else a mixer input) carrying analogue n
  function meterFor(n: number): number | null {
    for (let p = 1; p <= L.pcmIns; p++) {
      const s = enumSrc(ctls, N.pcmIn(p));
      if (s.cat === "analogue" && s.n === n) return L.meter.pcmIn(p);
    }
    for (let m = 1; m <= L.mixerIns; m++) {
      const s = enumSrc(ctls, N.mixerIn(m));
      if (s.cat === "analogue" && s.n === n) return L.meter.mixerIn(m);
    }
    for (let d = 1; d <= L.dspIns; d++) {
      const s = enumSrc(ctls, N.dspIn(d));
      if (s.cat === "analogue" && s.n === n) return L.meter.dspIn(d);
    }
    return null;
  }

  /** preamp gain in dB (0 … 69 dB, linear steps) */
  function gainDb(c: Control): number {
    if (c.dbMin == null || c.dbMax == null) return c.values[0];
    return Math.round(c.dbMin + ((c.values[0] - c.min) * (c.dbMax - c.dbMin)) / (c.max - c.min));
  }

  function setGain(n: number, v: number) {
    const w = valueWrite(ctls, N.lineInGain(n), v);
    if (w) device.write([w]);
  }

  async function setPhantom(name: string, on: boolean) {
    if (on && !(await confirm({ title: t("inputs.48v.confirm.title"), text: t("inputs.48v.confirm.text"), confirm: t("inputs.48v.confirm.ok"), danger: true })))
      return;
    setBool(name, on);
  }
</script>

<div class="flex h-full min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto p-3.5" data-accent="inputs">
  {#if phantom.length}
    <div class="flex gap-2">
      {#each phantom as p (p.name)}
        {const range = $derived(p.name.match(/\d+-\d+/)?.[0] ?? "")}
        <Toggle
          variant="mute"
          size="lg"
          bind:pressed={() => getBool(p.name), (on) => setPhantom(p.name, on)}
          {...help(t("inputs.48v.help", { range }))}>{t("inputs.48v", { range })}</Toggle
        >
      {/each}
    </div>
  {/if}
  <div class="grid grid-cols-[repeat(auto-fill,minmax(14rem,1fr))] gap-2.5">
    {#each inputs as n (n)}
      {const level = $derived(ctls.byName(N.lineInLevel(n)))}
      {const name = $derived(srcLabel({ cat: "analogue", n }))}
      {const m = $derived(meterFor(n))}
      <Card.Root size="sm" aria-label={name}>
        <Card.Header>
          <Card.Title class="text-sm font-medium">{name}</Card.Title>
        </Card.Header>
        <Card.Content class="flex flex-col gap-2.5">
          <NameField class="w-40" value={nameFor([`in:analogue:${n}`])} placeholder={t("name.placeholder")} label={name} onsave={(v) => setNames([`in:analogue:${n}`], v)} />
          <div class="flex flex-wrap gap-1.5">
            {#if level}
              <div {...help(t("inputs.level.help"))}>
                <Segmented
                  variant="primary"
                  label={t("inputs.level", { name })}
                  value={getEnum(level.name)}
                  options={level.items.map((it) => ({ value: it, label: it.toUpperCase() }))}
                  onchange={(v) => setEnum(level.name, v)}
                />
              </div>
            {/if}
            {#if ctls.byName(N.lineInPhantom(n))}
              <Toggle
                variant="mute"
                bind:pressed={() => getBool(N.lineInPhantom(n)), (on) => setPhantom(N.lineInPhantom(n), on)}
                {...help(t("inputs.48v.help", { range: `${n}` }))}>48V</Toggle
              >
            {/if}
            {#if ctls.byName(N.lineInAirEnum(n))}
              {const air = $derived(ctls.byName(N.lineInAirEnum(n))!)}
              <div {...help(t("inputs.air.help"))}>
                <Segmented
                  variant="primary"
                  label={t("inputs.air.mode", { name })}
                  value={getEnum(air.name)}
                  options={air.items.map((it) => ({ value: it, label: it === "Off" ? t("inputs.air.off") : it.replace("Presence", "AIR").replace(" + Drive", "+D") }))}
                  onchange={(v) => setEnum(air.name, v)}
                />
              </div>
            {:else if ctls.byName(N.lineInAir(n))}
              <Toggle variant="primary" bind:pressed={() => getBool(N.lineInAir(n)), (on) => setBool(N.lineInAir(n), on)} {...help(t("inputs.air.help"))}>AIR</Toggle>
            {/if}
            {#if ctls.byName(N.lineInPad(n))}
              <Toggle variant="primary" bind:pressed={() => getBool(N.lineInPad(n)), (on) => setBool(N.lineInPad(n), on)} {...help(t("inputs.pad.help"))}>PAD</Toggle>
            {/if}
            {#if ctls.byName(N.lineInSafe(n))}
              <Toggle variant="primary" bind:pressed={() => getBool(N.lineInSafe(n)), (on) => setBool(N.lineInSafe(n), on)} {...help(t("inputs.safe.help"))}>SAFE</Toggle>
            {/if}
            {#if ctls.byName(N.lineInMute(n))}
              <Toggle variant="mute" bind:pressed={() => getBool(N.lineInMute(n)), (on) => setBool(N.lineInMute(n), on)} {...help(t("inputs.mute.help"))}>{t("inputs.mute")}</Toggle>
            {/if}
          </div>
          {#if ctls.byName(N.lineInGain(n))}
            {const gain = $derived(ctls.byName(N.lineInGain(n))!)}
            {const autogain = $derived(getBool(N.lineInAutogain(n)))}
            <div class="flex items-center gap-2" {...help(t("inputs.gain.help"))}>
              <Slider
                type="single"
                min={gain.min}
                max={gain.max}
                step={gain.step}
                disabled={!gain.writable || autogain}
                aria-label={t("inputs.gain", { name })}
                bind:value={() => gain.values[0], (v) => setGain(n, v)}
              />
              <span class="text-muted-foreground w-12 flex-none text-end font-mono text-[0.6875rem]">{gainDb(gain)} dB</span>
              {#if ctls.byName(N.lineInAutogain(n))}
                <Toggle
                  variant="primary"
                  size="sm"
                  bind:pressed={() => autogain, (on) => setBool(N.lineInAutogain(n), on)}
                  {...help(t("inputs.autogain.help"))}>{t("inputs.autogain")}</Toggle
                >
              {/if}
            </div>
          {/if}
          {#if m !== null}<LevelMeter orientation="horizontal" index={m} />{/if}
        </Card.Content>
      </Card.Root>
    {/each}
  </div>
</div>
