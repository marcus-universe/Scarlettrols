<script lang="ts">
  import PlusIcon from "@lucide/svelte/icons/plus";
  import { changeStrip, removeStrip, strips as getStrips } from "$lib/actions.svelte";
  import { Toggle } from "$lib/components/ui/toggle";
  import { t } from "$lib/i18n/index.svelte";
  import { layout, readMix } from "$lib/model/routing";
  import { device, help } from "$lib/store.svelte";
  import { cn } from "$lib/utils";
  import ChannelStrip from "./ChannelStrip.svelte";
  import SourcePicker from "./SourcePicker.svelte";

  /**
   * The channel strips of one mix (one bus or a stereo pair), in the sections
   * hardware inputs and software playback, with the panel to add channels.
   * Without `buses` the strips are shown dimmed and inert.
   */
  let { buses, class: className }: { buses: number[] | null; class?: string } = $props();

  let picker = $state<"hw" | "daw" | null>(null);
  const L = $derived(layout(device.ctls));
  const all = $derived(getStrips());
  const view = $derived(buses ? readMix(device.ctls, device.app, buses, all) : null);
  const sections = $derived([
    { kind: "hw" as const, title: t("mixer.hardwareInputs"), list: all.filter((s) => s.section === "hw"), add: t("mixer.add.hw") },
    { kind: "daw" as const, title: t("mixer.softwarePlayback"), list: all.filter((s) => s.section === "daw"), add: t("mixer.add.daw") },
  ]);
</script>

<div class={cn("flex min-h-0 min-w-0 flex-1 gap-2.5", className)}>
  <div class={cn("flex min-w-0 flex-1 flex-col gap-3 overflow-auto", !buses && "opacity-25")} inert={!buses}>
    {#each sections as sec (sec.kind)}
      <section class="flex min-h-0 flex-1 flex-col gap-1.5" aria-label={sec.title}>
        <h2 class="text-muted-foreground text-[0.6875rem] font-semibold tracking-wider uppercase">{sec.title}</h2>
        <div class="flex min-h-0 flex-1 gap-1">
          {#each sec.list as s (s.key)}
            {#if buses && view}
              <ChannelStrip
                strip={s}
                mix={view.get(s.key)!}
                stereoMix={buses.length === 2}
                onchange={(patch) => changeStrip(buses, all, s.key, patch)}
                onremove={() => removeStrip(s)}
              />
            {:else}
              <div class="bg-surface text-subtle-foreground flex w-(--strip-w) flex-none items-end justify-center rounded-md border pb-2 text-[0.6875rem]" aria-hidden="true">
                {s.label}
              </div>
            {/if}
          {/each}
          <Toggle
            variant="outline"
            class="h-auto w-10 flex-none self-stretch"
            bind:pressed={() => picker === sec.kind, (on) => (picker = on ? sec.kind : null)}
            disabled={!buses}
            aria-label={sec.add}
            {...help(sec.add)}
          >
            <PlusIcon />
          </Toggle>
        </div>
      </section>
    {/each}
  </div>

  {#if picker && buses}
    <SourcePicker kind={picker} strips={all} layout={L} onclose={() => (picker = null)} />
  {/if}
</div>
