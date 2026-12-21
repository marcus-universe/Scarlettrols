<script lang="ts">
  import { confirm } from "$lib/actions.svelte";
  import { api } from "$lib/api";
  import SelectField from "$lib/components/app/SelectField.svelte";
  import SettingRow from "$lib/components/app/SettingRow.svelte";
  import { Switch } from "$lib/components/ui/switch";
  import { t } from "$lib/i18n/index.svelte";
  import { device, help } from "$lib/store.svelte";
  import type { AudioSettings } from "$lib/types";
  import { cn } from "$lib/utils";

  /** PipeWire buffer size and Safe Mode, directly below the sample rate. */
  let audio = $state<AudioSettings | null>(null);
  let busy = $state(false);
  let error = $state("");
  const live = $derived(device.mode === "live");
  const locked = $derived(!live || !audio || busy);

  async function load() {
    try {
      audio = await api.audioSettings();
      error = "";
    } catch (e) {
      error = String(e);
    }
  }
  $effect(() => {
    load();
  });

  // rough round trip: quantum in + out, ALSA period in + out, headroom
  const latencyMs = $derived.by(() => {
    if (!audio?.minQuantum) return null;
    const rate = audio.rate ?? device.sampleRate ?? 48000;
    return ((2 * audio.minQuantum + 2 * audio.period + audio.headroom) / rate) * 1000;
  });

  async function run(action: () => Promise<void>) {
    busy = true;
    try {
      await action();
    } catch (e) {
      error = String(e);
    }
    await load();
    busy = false;
  }

  async function setSafe(on: boolean) {
    const ok = await confirm({
      title: on ? t("stream.safe.confirm.on") : t("stream.safe.confirm.off"),
      text: t("stream.safe.confirm.text"),
      confirm: on ? t("common.enable") : t("common.disable"),
    });
    if (ok) await run(() => api.setSafeMode(on));
  }
</script>

<div class={cn("flex flex-col gap-1.5 py-1", busy && "opacity-60")} aria-busy={busy}>
  <h3 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{t("stream.title")}</h3>
  <div class="grid grid-cols-2 gap-2.5">
    <SettingRow stacked label={t("stream.buffer")} {...help(t("stream.buffer.help"))}>
      <SelectField
        label={t("stream.buffer")}
        value={audio?.minQuantum ? String(audio.minQuantum) : null}
        options={(audio?.buffers ?? []).map((b) => ({ value: String(b), label: String(b) }))}
        disabled={locked}
        onchange={(v) => run(() => api.setBufferSize(Number(v)))}
      />
    </SettingRow>
    <SettingRow stacked label={t("stream.safe")} {...help(t("stream.safe.help"))}>
      <div class="flex h-7 items-center">
        <Switch
          aria-label={t("stream.safe")}
          disabled={locked}
          bind:checked={() => audio?.safeMode ?? false, (on) => void setSafe(on)}
        />
      </div>
    </SettingRow>
  </div>
  <SettingRow label={t("stream.latency")} {...help(t("stream.latency.help"))}>
    <output>{latencyMs ? `≈ ${latencyMs.toFixed(1)} ms` : "–"}</output>
  </SettingRow>
  {#if !live}<p class="text-subtle-foreground text-[0.6875rem]">{t("stream.liveOnly")}</p>{/if}
  {#if error}<p class="text-destructive text-[0.6875rem]" role="alert">{error}</p>{/if}
</div>
