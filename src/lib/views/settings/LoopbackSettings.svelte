<script lang="ts">
  import { addLoopback, moveLoopback, removeLoopback } from "$lib/actions.svelte";
  import Section from "$lib/components/app/Section.svelte";
  import SelectField from "$lib/components/app/SelectField.svelte";
  import SettingRow from "$lib/components/app/SettingRow.svelte";
  import { Button } from "$lib/components/ui/button";
  import { t } from "$lib/i18n/index.svelte";
  import { pipewireChannel } from "$lib/model/pipewire";
  import { enumSrc, layout, loopbacks, N, srcLabel } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  const L = $derived(layout(device.ctls));
  const lbs = $derived(loopbacks(device.app, device.ctls));
  const pairs = $derived(Array.from({ length: L.pcmIns / 2 }, (_, i): [number, number] => [2 * i + 1, 2 * i + 2]));
  const taken = $derived(new Set(lbs.flatMap((l) => l.pcm)));
  let newPair = $state<string | null>(null);

  function pairInfo(p: [number, number]) {
    const a = pipewireChannel(device.pwProfile, p[0], t, device.model);
    const b = pipewireChannel(device.pwProfile, p[1], t, device.model);
    return {
      pw: a.label === b.label ? a.label : `${a.label} + ${b.label}`,
      ok: a.reachable && b.reachable,
      current: `${srcLabel(enumSrc(device.ctls, N.pcmIn(p[0])))} / ${srcLabel(enumSrc(device.ctls, N.pcmIn(p[1])))}`,
    };
  }
  const pairLabel = (p: [number, number]) => {
    const info = pairInfo(p);
    return `${p[0]}/${p[1]} · ${info.pw}${info.ok ? "" : " ⚠"}`;
  };
</script>

<Section title="Loopback">
  <p class="text-muted-foreground text-[0.6875rem]">{t("loopback.hint")}</p>
  <SettingRow label={t("loopback.profile")} {...help(t("loopback.profile.help"))}>
    <strong>{device.pwProfile?.split(" (")[0] ?? t("common.unknown")}</strong>
  </SettingRow>
  {#each lbs as lb, i (lb.id)}
    {const info = $derived(pairInfo(lb.pcm))}
    <div class="bg-surface flex flex-col gap-1.5 rounded-md border p-2">
      <div class="flex items-center justify-between">
        <strong>Loopback {2 * i + 1}-{2 * i + 2}</strong>
        {#if lbs.length > 1}
          <Button variant="ghost" size="xs" onclick={() => removeLoopback(lb.id)} {...help(t("loopback.remove.help"))}>{t("common.remove")}</Button>
        {/if}
      </div>
      <SettingRow stacked label={t("loopback.channels")} {...help(t("loopback.channels.help"))}>
        <SelectField
          label={t("loopback.channels")}
          value={String(lb.pcm[0])}
          options={pairs.map((p) => ({ value: String(p[0]), label: pairLabel(p), disabled: taken.has(p[0]) && !lb.pcm.includes(p[0]) }))}
          onchange={(v) => moveLoopback(lb.id, [+v, +v + 1])}
        />
      </SettingRow>
      <p class={cn("text-[0.6875rem]", info.ok ? "text-muted-foreground" : "text-inputs")}>
        {info.ok ? t("loopback.pipewire", { where: info.pw }) : t("loopback.unreachable", { where: info.pw })}
      </p>
    </div>
  {/each}
  <div class="flex gap-1.5">
    <SelectField
      label={t("loopback.add.channels")}
      placeholder={t("loopback.add.placeholder")}
      value={newPair}
      options={pairs
        .filter((p) => !taken.has(p[0]) && !taken.has(p[1]))
        .map((p) => ({ value: String(p[0]), label: t("loopback.add.option", { pair: pairLabel(p), current: pairInfo(p).current }) }))}
      onchange={(v) => (newPair = v)}
    />
    <Button
      variant="outline"
      disabled={!newPair}
      onclick={() => {
        if (newPair && addLoopback([+newPair, +newPair + 1])) newPair = null;
      }}>{t("common.add")}</Button
    >
  </div>
</Section>
