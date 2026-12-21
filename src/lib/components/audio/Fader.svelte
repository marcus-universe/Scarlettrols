<script lang="ts">
  import { Slider as SliderPrimitive } from "bits-ui";
  import { FADER_WHEEL_STEP } from "$lib/config";
  import { t } from "$lib/i18n/index.svelte";
  import { formatDb } from "$lib/model/routing";
  import { dbToPos, FADER_STEPS, posToDb, ticks } from "$lib/taper";
  import { cn } from "$lib/utils";

  let {
    db,
    maxDb = 0,
    minDb = -80,
    label,
    disabled = false,
    hw = false,
    marks = [0, -12],
    onchange,
    class: className,
  }: {
    db: number;
    maxDb?: number;
    minDb?: number;
    label: string;
    disabled?: boolean;
    /** value follows a hardware knob: accent-coloured cap, not draggable */
    hw?: boolean;
    marks?: readonly number[];
    onchange?: (db: number) => void;
    class?: string;
  } = $props();

  const pos = $derived(Math.round(dbToPos(db, maxDb) * FADER_STEPS));
  const tickList = $derived(ticks([...marks], maxDb));
  const locked = $derived(disabled || hw);

  function set(p: number) {
    onchange?.(posToDb(Math.max(0, Math.min(FADER_STEPS, p)) / FADER_STEPS, maxDb, minDb));
  }

  function onwheel(e: WheelEvent) {
    if (locked) return;
    e.preventDefault();
    set(pos + (e.deltaY < 0 ? FADER_WHEEL_STEP : -FADER_WHEEL_STEP));
  }

  /** double-click: unity gain (or the top of the range if that is lower) */
  function ondblclick() {
    if (!locked) onchange?.(Math.min(0, maxDb));
  }

  const tick =
    "text-subtle-foreground after:border-subtle-foreground absolute right-1.5 translate-y-1/2 text-[0.5625rem] leading-none after:absolute after:top-1/2 after:-right-1.5 after:w-1 after:border-t after:content-['']";
</script>

<div class={cn("flex h-full min-h-20 gap-1", className)}>
  <div class="relative my-2 w-4.5" aria-hidden="true">
    {#each tickList as tk (tk.db)}
      <span class={tick} style:bottom="{tk.pos * 100}%">{tk.db}</span>
    {/each}
    <span class={tick} style:bottom="0%">-∞</span>
  </div>
  <SliderPrimitive.Root
    type="single"
    orientation="vertical"
    min={0}
    max={FADER_STEPS}
    step={1}
    bind:value={() => pos, set}
    disabled={locked}
    title={locked ? undefined : t("fader.dblclick")}
    class="relative my-2 flex w-7.5 cursor-ns-resize touch-none flex-col items-center select-none data-disabled:cursor-default"
    {onwheel}
    {ondblclick}
  >
    <span class="bg-surface border-border h-full w-1 rounded-sm border"></span>
    <SliderPrimitive.Thumb
      index={0}
      aria-label={label}
      aria-valuetext="{formatDb(db)} dB"
      data-hw={hw || undefined}
      class={cn("fader-cap focus-visible:ring-ring block outline-none focus-visible:ring-2", disabled && "opacity-45")}
    />
  </SliderPrimitive.Root>
</div>
