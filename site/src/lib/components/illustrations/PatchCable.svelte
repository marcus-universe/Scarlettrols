<script lang="ts">
  interface Props {
    class?: string
    color?: string
    d?: string
    from?: [number, number]
    to?: [number, number]
  }
  let {
    class: className = "",
    color = "var(--color-brand)",
    from = [20, 20],
    to = [380, 60],
    d,
  }: Props = $props()

  const path = $derived(
    d ?? `M ${from[0]} ${from[1]} C ${from[0] + 40} ${from[1] + 140}, ${to[0] - 40} ${to[1] + 140}, ${to[0]} ${to[1]}`,
  )
</script>

<svg class="cable {className}" viewBox="0 0 400 200" aria-hidden="true" style:--cable={color}>
  <path class="shadow" d={path} />
  <path class="wire" d={path} />
  <path class="sheen" d={path} />
  {#each [from, to] as end, i}
    <g transform="translate({end[0]} {end[1]})">
      <circle r="9" class="jack" />
      <circle r="4.5" class="hole" />
    </g>
  {/each}
</svg>

<style>
  .cable {
    display: block;
    overflow: visible;
  }
  path {
    fill: none;
    stroke-linecap: round;
  }
  .shadow {
    stroke: rgb(0 0 0 / 0.5);
    stroke-width: 9;
    transform: translateY(5px);
  }
  .wire {
    stroke: var(--cable);
    stroke-width: 6;
  }
  .sheen {
    stroke: rgb(255 255 255 / 0.25);
    stroke-width: 1.5;
    transform: translate(-1px, -1.5px);
  }
  .jack {
    fill: var(--color-ink-700);
    stroke: var(--color-ink-400);
    stroke-width: 2;
  }
  .hole {
    fill: var(--cable);
  }
</style>
