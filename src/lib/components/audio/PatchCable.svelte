<script lang="ts">
  import { PATCH } from "$lib/config";

  type Point = { x: number; y: number };
  type Dir = readonly [number, number];

  /** A cable between two jacks. `fromDir`/`toDir` point away from each jack. */
  let {
    from,
    to,
    fromDir,
    toDir = [0, 0],
    hue,
    lit = false,
    dim = false,
    loose = false,
    onselect,
  }: {
    from: Point;
    to: Point;
    fromDir: Dir;
    toDir?: Dir;
    hue: number;
    lit?: boolean;
    dim?: boolean;
    /** being dragged, not plugged in yet */
    loose?: boolean;
    onselect?: () => void;
  } = $props();

  const d = $derived.by(() => {
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const k = Math.min(PATCH.maxSlack, Math.max(PATCH.minSlack, dist * PATCH.slack));
    const r = (n: number) => Math.round(n * 10) / 10;
    return `M${r(from.x)},${r(from.y)} C${r(from.x + fromDir[0] * k)},${r(from.y + fromDir[1] * k)} ${r(to.x + toDir[0] * k)},${r(to.y + toDir[1] * k)} ${r(to.x)},${r(to.y)}`;
  });
</script>

<path class="patch-cable" {d} style:--hue={hue} data-lit={lit || undefined} data-dim={dim || undefined} data-loose={loose || undefined} />
{#if onselect}
  <!-- pointer shortcut only: the same action is on the sink port for keyboard users -->
  <path class="patch-cable-hit" {d} onclick={onselect} role="presentation" />
{/if}
