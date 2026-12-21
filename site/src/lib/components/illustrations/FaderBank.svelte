<script lang="ts">
  interface Props {
    class?: string
    values?: number[]
  }
  let { class: className = "", values = [0.72, 0.55, 0.8, 0.4, 0.63] }: Props = $props()
  const height = 160
</script>

<svg class="faders {className}" viewBox="0 0 {values.length * 36} {height + 20}" aria-hidden="true">
  {#each values as value, i}
    <g transform="translate({i * 36 + 18} 10)">
      {#each [0, 0.25, 0.5, 0.75, 1] as tick}
        <line class="tick" x1="-12" x2="-7" y1={tick * height} y2={tick * height} />
      {/each}
      <rect class="slot" x="-2" y="0" width="4" height={height} rx="2" />
      <g class="cap" style:--y="{(1 - value) * height}px" style:--d="{i * -1.3}s">
        <rect x="-11" y="-7" width="22" height="14" rx="3" />
        <line x1="-8" x2="8" y1="0" y2="0" />
      </g>
    </g>
  {/each}
</svg>

<style>
  .faders {
    display: block;
    overflow: visible;
  }
  .slot {
    fill: var(--color-ink-950);
    stroke: var(--color-ink-600);
  }
  .tick {
    stroke: var(--color-ink-500);
    stroke-width: 1.5;
  }
  .cap {
    transform: translateY(var(--y));
  }
  .cap rect {
    fill: var(--color-ink-100);
    stroke: var(--color-ink-400);
  }
  .cap line {
    stroke: var(--color-brand);
    stroke-width: 2.5;
  }

  @media (prefers-reduced-motion: no-preference) {
    .cap {
      animation: ride 8s ease-in-out infinite alternate;
      animation-delay: var(--d);
    }
  }

  @keyframes ride {
    0% {
      transform: translateY(var(--y));
    }
    50% {
      transform: translateY(calc(var(--y) - 18px));
    }
    100% {
      transform: translateY(calc(var(--y) + 12px));
    }
  }
</style>
