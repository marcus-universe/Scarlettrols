<script lang="ts">
  import { getBool, outputMuted, outputVolume, setBool, setOutputVolume, toggleOutputMute } from "$lib/actions.svelte";
  import SpeakerSwitch from "$lib/components/app/SpeakerSwitch.svelte";
  import TalkButton from "$lib/components/app/TalkButton.svelte";
  import Fader from "$lib/components/audio/Fader.svelte";
  import LevelMeter from "$lib/components/audio/LevelMeter.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { OUT_GAIN } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { N, formatDb, outputDefs, outputGroups } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Permanent monitor column of the Control 2 view: level, Main/Alt, Talk, Mute, Dim. */
  let { class: className }: { class?: string } = $props();

  const monitor = $derived(outputDefs(device.ctls, device.app).find((d) => d.kind === "monitor"));
  const g = $derived(monitor ? outputGroups(monitor, true)[0] : null);
  const vol = $derived(g ? outputVolume(g) : null);
</script>

<aside class={cn("bg-bar flex w-(--monitor-w) flex-none flex-col items-center gap-3 border-s p-3", className)} aria-label={t("routing.outputs")}>
  <h2 class="text-sm font-medium">{t("routing.outputs")}</h2>
  {#if g && vol}
    <p class="text-muted-foreground text-center text-[0.6875rem]">{g.label}</p>
    <div class="flex min-h-40 flex-1 gap-1.5">
      <Fader
        db={vol.db}
        maxDb={OUT_GAIN.max}
        minDb={OUT_GAIN.min}
        hw={vol.hw}
        marks={OUT_GAIN.marks}
        label={t("output.volume", { name: g.label })}
        onchange={(db) => setOutputVolume(g, db)}
      />
      {#each g.meters as m (m)}<LevelMeter index={m} />{/each}
    </div>
    <output class="font-mono text-sm">{formatDb(vol.db)} dB</output>
    <SpeakerSwitch class="w-full" itemClass="flex-1" />
    <TalkButton class="w-full" />
    <div class="grid w-full grid-cols-2 gap-1.5">
      <Toggle
        variant="primary"
        bind:pressed={() => outputMuted(g), () => toggleOutputMute(g)}
        {...help(vol.hw ? t("output.mute.hw") : t("output.mute", { name: g.label }))}>Mute</Toggle
      >
      <Toggle variant="primary" bind:pressed={() => getBool(N.dim), (on) => setBool(N.dim, on)} disabled={!vol.hw} {...help(t("output.dim"))}
        >Dim</Toggle
      >
    </div>
  {/if}
</aside>
