<script lang="ts">
  import { confirm, getBool, getEnum, setBool, setEnum } from "$lib/actions.svelte";
  import Section from "$lib/components/app/Section.svelte";
  import Segmented from "$lib/components/app/Segmented.svelte";
  import SelectField from "$lib/components/app/SelectField.svelte";
  import SettingRow from "$lib/components/app/SettingRow.svelte";
  import { Separator } from "$lib/components/ui/separator";
  import { t } from "$lib/i18n/index.svelte";
  import { N } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";
  import StreamingSettings from "./StreamingSettings.svelte";

  const ctls = device.ctls;
  const fw = $derived(ctls.byName(N.firmware)?.values[0]);
  const clock = $derived(ctls.byName(N.clock));
  const digital = $derived(ctls.byName(N.digitalIo));
  const sync = $derived(getEnum(N.sync));
  const dmSwitch = $derived(ctls.byName(N.directMonitorSwitch));
  const dmEnum = $derived(ctls.byName(N.directMonitorEnum));
  const toOptions = (items: string[] = []) => items.map((v) => ({ value: v, label: v }));
  const onOff = $derived([
    { value: "on", label: t("common.enable") },
    { value: "off", label: t("common.disable") },
  ] as const);

  async function setDigitalMode(item: string) {
    if (await confirm({ title: t("device.digital.confirm.title"), text: t("device.digital.confirm.text"), confirm: t("device.digital.confirm.ok"), danger: true }))
      setEnum(N.digitalIo, item);
  }
</script>

<Section title={device.model || t("device.generic")}>
  <dl class="text-muted-foreground grid grid-cols-[auto_1fr] gap-x-2 gap-y-0.5">
    <dt>{t("device.firmware")}</dt>
    <dd class="text-foreground">{fw ?? "–"}</dd>
    <dt>{t("device.serial")}</dt>
    <dd class="text-foreground select-text">{device.info?.serial ?? "–"}</dd>
  </dl>
  <Separator />
  <div class="grid grid-cols-2 gap-2.5">
    <SettingRow stacked label={t("device.sampleRate")} {...help(t("device.sampleRate.help"))}>
      <output class="flex h-7 items-center">{device.sampleRate ? `${device.sampleRate / 1000} kHz` : t("device.inactive")}</output>
    </SettingRow>
    {#if clock}
      <SettingRow stacked label={t("device.clock")} {...help(t("device.clock.help"))}>
        <SelectField
          label={t("device.clock")}
          value={getEnum(N.clock)}
          options={toOptions(clock.items)}
          disabled={!clock.writable}
          onchange={(v) => setEnum(N.clock, v)}
        />
      </SettingRow>
    {/if}
  </div>
  <StreamingSettings />
  {#if sync !== undefined}
    <SettingRow label={t("device.sync")} {...help(t("device.sync.help"))}>
      <strong class={cn(sync !== "Locked" && "text-destructive")}>{sync ?? "–"}</strong>
    </SettingRow>
  {/if}
  {#if dmSwitch || dmEnum}
    <Separator />
    <SettingRow stacked label={t("device.directMonitor")} {...help(t("device.directMonitor.help"))}>
      {#if dmEnum}
        <Segmented
          label={t("device.directMonitor")}
          value={getEnum(N.directMonitorEnum) ?? ""}
          options={toOptions(dmEnum.items)}
          onchange={(v) => setEnum(N.directMonitorEnum, v)}
        />
      {:else}
        <Segmented
          label={t("device.directMonitor")}
          value={getBool(N.directMonitorSwitch) ? "on" : "off"}
          options={onOff}
          onchange={(v) => setBool(N.directMonitorSwitch, v === "on")}
        />
      {/if}
    </SettingRow>
  {/if}
  {#if digital}
    <Separator />
    <SettingRow stacked label={t("device.digital")} {...help(t("device.digital.help"))}>
      <SelectField
        label={t("device.digital")}
        value={getEnum(N.digitalIo)}
        options={toOptions(digital.items)}
        disabled={!digital.writable}
        onchange={setDigitalMode}
      />
    </SettingRow>
  {/if}
  {#if ctls.byName(N.phantomPersist)}
    <Separator />
    <SettingRow stacked label={t("device.retain48v")} {...help(t("device.retain48v.help"))}>
      <Segmented
        label={t("device.retain48v")}
        value={getBool(N.phantomPersist) ? "on" : "off"}
        options={onOff}
        onchange={(v) => setBool(N.phantomPersist, v === "on")}
      />
    </SettingRow>
  {/if}
</Section>
