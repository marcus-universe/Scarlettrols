<script lang="ts">
  import type { OutputIcon } from "$lib/model/routing";
  import { cn } from "$lib/utils";

  /** Connector pictograms of the output list (not in the icon library). */
  let { name, class: className }: { name: OutputIcon; class?: string } = $props();
  const wide = $derived(name === "speakers" || name === "headphones");
</script>

<svg
  class={cn("block h-6.5 shrink-0", wide ? "aspect-2/1" : "aspect-square", className)}
  viewBox={wide ? "0 0 48 24" : "0 0 24 24"}
  aria-hidden="true"
  fill="none"
  stroke="currentColor"
  stroke-width="1.6"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  {#if name === "speakers"}
    {#each [2, 26] as x (x)}
      <rect {x} y="1.5" width="20" height="21" rx="2.5" />
      <circle cx={x + 10} cy="7.5" r="3" />
      <circle cx={x + 10} cy="15.5" r="4.2" />
      <circle cx={x + 10} cy="15.5" r="1.2" fill="currentColor" />
    {/each}
  {:else if name === "line"}
    <path d="M2 8h9l2-2h5l3 2-3 2h-5l-2-2" />
    <path d="M2 16h9l2-2h5l3 2-3 2h-5l-2-2" />
  {:else if name === "headphones"}
    <path d="M3 17v-4a9 9 0 0 1 18 0v4" />
    <rect x="2" y="14" width="5" height="8" rx="1.5" />
    <rect x="17" y="14" width="5" height="8" rx="1.5" />
    <path d="M25.5 2v20" />
    <path d="M29 8h7l2-2h4l3 2-3 2h-4l-2-2" />
    <path d="M29 16h7l2-2h4l3 2-3 2h-4l-2-2" />
  {:else if name === "spdif"}
    <circle cx="8" cy="12" r="5" />
    <circle cx="8" cy="12" r="1.4" fill="currentColor" />
    <circle cx="18" cy="12" r="3.5" />
  {:else if name === "adat"}
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <rect x="7" y="9.5" width="10" height="5" rx="1" />
  {:else if name === "loopback"}
    <path d="M17 4h1.5A3.5 3.5 0 0 1 22 7.5v7a3.5 3.5 0 0 1-3.5 3.5H8" />
    <path d="M11 15l-3 3 3 3" />
    <path d="M7 18H5.5A3.5 3.5 0 0 1 2 14.5v-7A3.5 3.5 0 0 1 5.5 4H17" />
  {/if}
</svg>
