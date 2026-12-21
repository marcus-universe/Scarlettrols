<script lang="ts">
  import { cn } from "$lib/utils";

  /** Miniature of the app drawn with the tokens of one theme (decorative). */
  let { theme, class: className }: { theme: string; class?: string } = $props();
</script>

<div
  data-theme={theme}
  class={cn("bg-background grid aspect-[16/10] w-full grid-rows-[0.875rem_1fr] overflow-hidden rounded-md border", className)}
  aria-hidden="true"
>
  <div class="bg-bar flex items-center gap-1 border-b px-1.5">
    <span class="bg-brand size-1.5 rounded-full"></span>
    <span class="bg-secondary h-1.5 w-4 rounded-sm"></span>
    <span class="bg-routing h-1.5 w-6 rounded-sm"></span>
    <span class="bg-inputs h-1.5 w-4 rounded-sm"></span>
  </div>
  <div class="flex gap-1 p-1.5">
    <div class="bg-card flex w-[30%] flex-col gap-1 rounded-sm border p-1">
      <div class="flex flex-1 gap-0.5">
        <span class="bg-meter-ok mt-auto h-3/4 w-1 rounded-[1px]"></span>
        <span class="bg-meter-warn mt-auto h-1/2 w-1 rounded-[1px]"></span>
        <span class="bg-surface relative ms-auto w-1 rounded-[1px]"><span class="bg-fader-cap absolute top-1/3 -left-1 h-1 w-3 rounded-[1px]"></span></span>
      </div>
      <span class="bg-routing h-1.5 rounded-[2px]"></span>
    </div>
    {#each [0.35, 0.6, 0.2] as cap (cap)}
      <div class="bg-surface flex flex-1 flex-col items-center gap-1 rounded-sm border p-1">
        <span class="bg-input relative w-0.5 flex-1 rounded-full">
          <span class="bg-fader-cap absolute -left-1 h-1 w-2.5 rounded-[1px]" style:top="{cap * 100}%"></span>
        </span>
        <span class="flex gap-0.5">
          <span class="bg-mute size-1.5 rounded-[1px]"></span>
          <span class="bg-solo size-1.5 rounded-[1px]"></span>
        </span>
      </div>
    {/each}
  </div>
</div>
