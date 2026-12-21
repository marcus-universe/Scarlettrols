<script lang="ts">
  import XIcon from "@lucide/svelte/icons/x";
  import { addStrip, removeStrip } from "$lib/actions.svelte";
  import { Button } from "$lib/components/ui/button";
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { freeSlots, sameSrc, srcLabel, type Layout, type Src, type SrcCat, type Strip } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";

  /** Panel to add/remove mixer channels (mono or stereo pair). */
  let {
    kind,
    strips,
    layout,
    onclose,
    class: className,
  }: { kind: "hw" | "daw"; strips: Strip[]; layout: Layout; onclose: () => void; class?: string } = $props();

  const free = $derived(freeSlots(device.ctls).length);
  const sections = $derived<{ title: string; cat: SrcCat; count: number }[]>(
    kind === "hw"
      ? (
          [
            { title: "Analogue", cat: "analogue", count: layout.talkbackInput === null ? layout.sources.analogue : layout.talkbackInput - 1 },
            { title: "DSP", cat: "dsp", count: layout.sources.dsp },
            { title: "S/PDIF", cat: "spdif", count: layout.sources.spdif },
            { title: "ADAT", cat: "adat", count: layout.sources.adat },
          ] as const
        ).filter((x) => x.count > 0)
      : [{ title: "Playback", cat: "pcm", count: layout.sources.pcm }],
  );
  const title = $derived(kind === "hw" ? t("mixer.hardwareInputs") : t("mixer.softwarePlayback"));

  const stripFor = (srcs: Src[]) => strips.find((s) => s.srcs.length === srcs.length && s.srcs.every((x, i) => sameSrc(x, srcs[i])));
  const used = (s: Src) => strips.some((st) => st.srcs.some((x) => sameSrc(x, s)));
  const names = (srcs: Src[]) => srcs.map(srcLabel).join(" + ");

  function toggle(srcs: Src[]) {
    const existing = stripFor(srcs);
    if (existing) removeStrip(existing);
    else if (!srcs.some(used)) addStrip(srcs);
    else device.error = t("picker.conflict", { names: names(srcs) });
  }
</script>

<aside class={cn("bg-card flex w-55 flex-none flex-col gap-2 overflow-y-auto rounded-md border p-2.5", className)} aria-label={title}>
  <header class="flex items-center justify-between">
    <span class="text-sm font-medium">{title}</span>
    <Button variant="ghost" size="icon-sm" aria-label={t("common.close")} onclick={onclose}><XIcon /></Button>
  </header>
  <p class="text-muted-foreground">{t("picker.free", { n: free })}</p>
  {#each sections as sec (sec.cat)}
    <h3 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{sec.title}</h3>
    <div class="grid grid-cols-[1fr_1fr_1.4fr] gap-1">
      {#each Array.from({ length: sec.count / 2 }, (_, i) => 2 * i + 1) as n (n)}
        {const a = $derived({ cat: sec.cat, n })}
        {const b = $derived({ cat: sec.cat, n: n + 1 })}
        {#each [[a], [b], [a, b]] as srcs (srcs.length + "-" + srcs[0].n)}
          {const on = $derived(!!stripFor(srcs))}
          <Toggle
            variant="primary"
            size="sm"
            bind:pressed={() => on, () => toggle(srcs)}
            class={cn(!on && srcs.some(used) && "opacity-50")}
            {...help(on ? t("picker.remove", { names: names(srcs) }) : t(srcs.length === 2 ? "picker.addStereo" : "picker.addMono", { names: names(srcs) }))}
          >
            {srcs.length === 2 ? `${n} + ${n + 1}` : srcs[0].n}
          </Toggle>
        {/each}
      {/each}
    </div>
  {/each}
</aside>
