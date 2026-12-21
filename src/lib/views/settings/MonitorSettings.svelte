<script lang="ts">
  import { confirm, getBool, getEnum, setBool, setEnum } from "$lib/actions.svelte";
  import Section from "$lib/components/app/Section.svelte";
  import Segmented from "$lib/components/app/Segmented.svelte";
  import SelectField from "$lib/components/app/SelectField.svelte";
  import SettingRow from "$lib/components/app/SettingRow.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import { Checkbox } from "$lib/components/ui/checkbox";
  import { Label } from "$lib/components/ui/label";
  import * as RadioGroup from "$lib/components/ui/radio-group";
  import { t } from "$lib/i18n/index.svelte";
  import {
    groupSource,
    layout,
    mixKey,
    monitorControls,
    MONITOR_CHOICES,
    N,
    outputDefs,
    outputGroups,
    parseSrc,
    setMonitorControls,
    srcLabel,
    type MonitorControls,
  } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";

  /** Speaker switching, monitor controls and talkback. */
  const uid = $props.id();
  const ctls = device.ctls;
  const L = $derived(layout(ctls));
  const speaker = $derived(getEnum(N.speakerSwitching));
  const talkback = $derived(getEnum(N.talkback));
  const monitor = $derived(monitorControls(ctls));
  const tbSlot = $derived(L.mixerIns);
  const tbSource = $derived(ctls.byName(N.mixerIn(tbSlot)));
  const onOff = $derived([
    { value: "on", label: t("common.enable") },
    { value: "off", label: t("common.disable") },
  ] as const);

  // outputs with a custom mix: possible talkback destinations
  const mixOutputs = $derived(
    outputDefs(ctls, device.app)
      .flatMap((d) => outputGroups(d, device.app.stereo[d.id] ?? true))
      .flatMap((g) => {
        const src = groupSource(ctls, g);
        return src.type === "mix" ? [{ g, buses: src.buses }] : [];
      }),
  );

  const choiceLabel = (c: MonitorControls) => (c === "all" ? t("monitor.all") : c === "none" ? t("monitor.none") : c);

  async function setSpeakerSwitching(on: boolean) {
    if (!on && !(await confirm({ title: t("speaker.off.title"), text: t("speaker.off.text"), confirm: t("common.disable") }))) return;
    setEnum(N.speakerSwitching, on ? "Main" : "Off");
  }
</script>

<Section title="Speaker Switching" {...help(t("speaker.help"))}>
  <Segmented label="Speaker Switching" value={speaker === "Off" ? "off" : "on"} options={onOff} onchange={(v) => setSpeakerSwitching(v === "on")} />
</Section>

<Section title="Monitor Controls" {...help(t("monitor.help"))}>
  <RadioGroup.Root
    class="flex flex-wrap gap-x-3.5 gap-y-1.5"
    aria-label="Monitor Controls"
    bind:value={() => (monitor === "custom" ? "" : monitor), (v) => v && device.write(setMonitorControls(ctls, v as Exclude<MonitorControls, "custom">))}
  >
    {#each MONITOR_CHOICES as c (c)}
      <div class="flex items-center gap-1.5">
        <RadioGroup.Item value={c} id="{uid}-mon-{c}" />
        <Label for="{uid}-mon-{c}" class="font-normal">{choiceLabel(c)}</Label>
      </div>
    {/each}
  </RadioGroup.Root>
  {#if monitor === "custom"}<p class="text-subtle-foreground text-[0.6875rem]">{t("monitor.custom")}</p>{/if}
</Section>

{#if talkback}
  <Section title="Talkback" {...help(t("talkback.help"))}>
    <Segmented
      label="Talkback"
      value={talkback === "Disabled" ? "off" : "on"}
      options={onOff}
      onchange={(v) => (v === "off" ? setEnum(N.talkback, "Disabled") : talkback === "Disabled" && setEnum(N.talkback, "Off"))}
    />
    <SettingRow stacked label={t("talkback.source")}>
      <SelectField
        label={t("talkback.source")}
        value={tbSource ? tbSource.items[tbSource.values[0]] : null}
        options={(tbSource?.items ?? []).filter((i) => !i.startsWith("Mix")).map((i) => ({ value: i, label: srcLabel(parseSrc(i)) }))}
        disabled={!tbSource}
        onchange={(v) => tbSource && setEnum(tbSource.name, v)}
      />
    </SettingRow>
    <SettingRow stacked label={t("talkback.level")}>
      <LevelMeter orientation="horizontal" index={L.meter.mixerIn(tbSlot)} />
    </SettingRow>
    {#if mixOutputs.length}
      <SettingRow stacked label={t("talkback.mixes")}>
        {#each mixOutputs as { g, buses } (g.key)}
          {const on = $derived(buses.every((b) => getBool(N.talkbackMix(b))))}
          <div class="flex items-center gap-1.5">
            <Checkbox id="{uid}-tb-{g.key}" bind:checked={() => on, (v) => buses.forEach((b) => setBool(N.talkbackMix(b), v))} />
            <Label for="{uid}-tb-{g.key}" class="font-normal">{g.label} <span class="text-subtle-foreground">({mixKey(buses)})</span></Label>
          </div>
        {/each}
      </SettingRow>
    {/if}
  </Section>
{/if}
