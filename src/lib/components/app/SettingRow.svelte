<script lang="ts">
  import type { Snippet } from "svelte";
  import { cn } from "$lib/utils";

  /** Label + control. `stacked` puts the control below the label. */
  let {
    label,
    stacked = false,
    children,
    class: className,
    ...rest
  }: { label: string; stacked?: boolean; children: Snippet; class?: string; [k: string]: unknown } = $props();
</script>

<div class={cn("flex gap-1.5", stacked ? "flex-col" : "items-center justify-between", className)} {...rest}>
  <span class="text-muted-foreground text-[0.6875rem]">{label}</span>
  {@render children()}
</div>
