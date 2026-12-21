<script lang="ts">
  import { help } from "$lib/store.svelte";

  /**
   * One jack of the patchbay with its label. `side` is where the jack sits
   * (inline start/end, or below/above the label for the mixer rows).
   * Pointer dragging is handled by the patchbay through `data-port`.
   */
  let {
    id,
    label,
    description,
    side,
    hue = null,
    armed = false,
    target = false,
    dim = false,
    onactivate,
    ondisconnect,
  }: {
    id: string;
    label: string;
    /** full name and connection, for assistive tech and the status bar */
    description: string;
    side: "start" | "end" | "top" | "bottom";
    /** colour of the plugged cable, null = nothing plugged */
    hue?: number | null;
    armed?: boolean;
    target?: boolean;
    dim?: boolean;
    onactivate: (e: MouseEvent) => void;
    ondisconnect?: () => void;
  } = $props();
</script>

<button
  type="button"
  class="patch-port"
  data-port={id}
  data-side={side}
  data-connected={hue != null || undefined}
  data-target={target || undefined}
  data-dim={dim || undefined}
  style:--hue={hue}
  aria-pressed={armed}
  aria-label={description}
  onclick={onactivate}
  ondblclick={ondisconnect}
  {...help(description)}
>
  <span class="truncate">{label}</span>
  <span class="patch-jack" data-jack={id}></span>
</button>
