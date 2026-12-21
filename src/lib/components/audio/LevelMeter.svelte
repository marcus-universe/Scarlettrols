<script lang="ts">
  import { meters } from "$lib/meters";
  import { cn } from "$lib/utils";

  let {
    index,
    orientation = "vertical",
    class: className,
  }: { index: number; orientation?: "vertical" | "horizontal"; class?: string } = $props();
</script>

<!-- Decorative: the value is not announced, levels change 30 times a second. -->
<div class={cn("level-meter", className)} data-orientation={orientation} aria-hidden="true" {@attach meters.attach(index)}>
  <div class="clip"></div>
  <div class="bar"></div>
  <div class="peak"></div>
</div>
