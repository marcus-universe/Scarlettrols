<script lang="ts">
  import { Slider } from "$lib/components/ui/slider";
  import { FADER_WHEEL_STEP } from "$lib/config";
  import { formatDb } from "$lib/model/routing";
  import { dbToPos, FADER_STEPS, posToDb } from "$lib/taper";
  import { cn } from "$lib/utils";

  /** Horizontal level control with dB readout, same taper as the faders. */
  let {
    db,
    maxDb = 0,
    minDb = -80,
    label,
    disabled = false,
    onchange,
    class: className,
  }: { db: number; maxDb?: number; minDb?: number; label: string; disabled?: boolean; onchange: (db: number) => void; class?: string } = $props();

  const pos = $derived(Math.round(dbToPos(db, maxDb) * FADER_STEPS));
  const set = (p: number) => onchange(posToDb(Math.max(0, Math.min(FADER_STEPS, p)) / FADER_STEPS, maxDb, minDb));
</script>

<div class={cn("flex items-center gap-2", className)}>
  <Slider
    type="single"
    min={0}
    max={FADER_STEPS}
    step={1}
    {disabled}
    aria-label={label}
    bind:value={() => pos, set}
    onwheel={(e: WheelEvent) => {
      if (disabled) return;
      e.preventDefault();
      set(pos + (e.deltaY < 0 ? FADER_WHEEL_STEP : -FADER_WHEEL_STEP));
    }}
    ondblclick={() => !disabled && onchange(Math.min(0, maxDb))}
  />
  <span class="text-muted-foreground w-10 flex-none text-end font-mono text-[0.6875rem]">{formatDb(db)}</span>
</div>
