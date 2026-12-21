<script lang="ts">
  import { Slider as SliderPrimitive } from "bits-ui";
  import { PAN_DETENT } from "$lib/config";
  import { cn } from "$lib/utils";

  let {
    pan,
    label,
    disabled = false,
    onchange,
    class: className,
  }: { pan: number; label: string; disabled?: boolean; onchange: (pan: number) => void; class?: string } = $props();

  const value = $derived(Math.round(pan * 100));
  const text = $derived(value === 0 ? "C" : value < 0 ? `L${-value}` : `R${value}`);
</script>

<SliderPrimitive.Root
  type="single"
  min={-100}
  max={100}
  step={1}
  bind:value={() => value, (v) => onchange(Math.abs(v / 100) < PAN_DETENT ? 0 : v / 100)}
  {disabled}
  title={text}
  ondblclick={() => !disabled && onchange(0)}
  class={cn("relative flex h-4 w-16 touch-none items-center select-none data-disabled:opacity-40", className)}
>
  <span class="bg-input relative h-0.5 w-full rounded-sm">
    <span class="bg-muted-foreground absolute top-1/2 left-1/2 h-1.5 w-px -translate-1/2"></span>
  </span>
  <SliderPrimitive.Thumb
    index={0}
    aria-label={label}
    aria-valuetext={text}
    class="pan-cap focus-visible:ring-ring block outline-none focus-visible:ring-2"
  />
</SliderPrimitive.Root>
