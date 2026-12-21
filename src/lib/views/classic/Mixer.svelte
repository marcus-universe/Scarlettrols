<script lang="ts">
  import MixStrips from "$lib/components/audio/MixStrips.svelte";
  import { t } from "$lib/i18n/index.svelte";
  import { groupSource, mixKey, srcLabel, type OutputGroup } from "$lib/model/routing";
  import { device } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Mixer of the selected output: its custom mix, or a picture of the direct connection. */
  let { group }: { group: OutputGroup | null } = $props();

  const source = $derived(group ? groupSource(device.ctls, group) : null);
  const buses = $derived(source?.type === "mix" ? source.buses : null);
  const sinkNums = $derived(
    group ? group.def.channelLabels.filter((_, i) => group.sinks.length === 2 || group.key.endsWith(`:${i}`)).map((l) => l.split(" ").pop()) : [],
  );
  const dot = "grid size-11 place-items-center rounded-full border-2 text-base";
</script>

<div class="relative flex min-h-0 min-w-0 flex-1 gap-2.5">
  <MixStrips {buses} />

  {#if group && source && source.type !== "mix"}
    <div class="pointer-events-none absolute inset-0 grid place-content-center justify-items-center gap-2" aria-live="polite">
      <p class="text-base">
        {source.type === "off" ? t("mixer.noSignal") : source.srcs[0].cat === "pcm" ? t("mixer.softwarePlayback") : t("mixer.hardwareInputs")}
      </p>
      <div class="flex gap-6">
        {#if source.type === "direct"}
          {#each source.srcs as s, i (i)}<span class={cn(dot, "border-primary text-primary")} title={srcLabel(s)}>{s.n}</span>{/each}
        {:else}
          {#each group.sinks as _, i (i)}<span class={cn(dot, "text-subtle-foreground")}>–</span>{/each}
        {/if}
      </div>
      <div class="flex gap-17">
        {#each group.sinks as _, i (i)}<span class="bg-foreground h-15 w-0.5"></span>{/each}
      </div>
      <div class="flex gap-6">
        {#each sinkNums as n (n)}<span class={cn(dot, "bg-secondary")}>{n}</span>{/each}
      </div>
      <p class="text-base">{group.def.label.replace(/ \d+-\d+$/, "")}</p>
      <small class="text-muted-foreground pt-4">{t("mixer.directHint")}</small>
    </div>
  {:else if group && buses}
    <p class="text-subtle-foreground absolute right-0 bottom-0 text-[0.6875rem]">{t("mixer.info", { name: group.label, buses: mixKey(buses).split("").join("/") })}</p>
  {:else if !group}
    <div class="absolute inset-0 grid place-content-center"><small class="text-muted-foreground">{t("mixer.pickOutput")}</small></div>
  {/if}
</div>
