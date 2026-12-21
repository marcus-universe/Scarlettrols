<script lang="ts">
  import { confirm, getBool, getEnum, nameFor, setBool, setEnum, setNames } from "$lib/actions.svelte";
  import Segmented from "$lib/components/app/Segmented.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import NameField from "$lib/components/audio/NameField.svelte";
  import * as Card from "$lib/components/ui/card";
  import { Toggle } from "$lib/components/ui/toggle";
  import { ANALOGUE_INPUTS } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { enumSrc, layout, N, srcLabel } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";

  const ctls = device.ctls;
  const L = $derived(layout(ctls));
  const inputs = $derived(
    Array.from({ length: ANALOGUE_INPUTS }, (_, i) => i + 1).filter((n) => ctls.byName(N.lineInAir(n)) || ctls.byName(N.lineInPad(n))),
  );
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
    return null;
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
            {#if ctls.byName(N.lineInAir(n))}
              <Toggle variant="primary" bind:pressed={() => getBool(N.lineInAir(n)), (on) => setBool(N.lineInAir(n), on)} {...help(t("inputs.air.help"))}>AIR</Toggle>
            {/if}
            {#if ctls.byName(N.lineInPad(n))}
              <Toggle variant="primary" bind:pressed={() => getBool(N.lineInPad(n)), (on) => setBool(N.lineInPad(n), on)} {...help(t("inputs.pad.help"))}>PAD</Toggle>
            {/if}
          </div>
          {#if m !== null}<LevelMeter orientation="horizontal" index={m} />{/if}
        </Card.Content>
      </Card.Root>
    {/each}
  </div>
</div>
