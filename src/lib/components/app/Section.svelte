<script lang="ts">
  import type { Snippet } from "svelte";
  import * as Card from "$lib/components/ui/card";
  import { cn } from "$lib/utils";

  /** A titled block of the settings panel. */
  let { title, children, class: className, ...rest }: { title?: string; children: Snippet; class?: string; [k: string]: unknown } = $props();
</script>

<Card.Root size="sm" class={cn("flex-none gap-2 py-3", className)} {...rest}>
  {#if title}
    <Card.Header class="px-3.5">
      <Card.Title class="text-sm font-medium">{title}</Card.Title>
    </Card.Header>
  {/if}
  <Card.Content class="flex flex-col gap-2 px-3.5">
    {@render children()}
  </Card.Content>
</Card.Root>
