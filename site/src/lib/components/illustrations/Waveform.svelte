<script lang="ts">
  interface Props {
    class?: string
    bars?: number
    seed?: number
  }
  let { class: className = "", bars = 96, seed = 3 }: Props = $props()

  const heights = $derived(
    Array.from({ length: bars }, (_, i) => {
      const t = i / bars
      const env = Math.sin(Math.PI * t) ** 0.6
      const wobble = Math.abs(Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4)
      return Math.max(0.06, env * (0.25 + 0.75 * wobble))
    }),
  )
</script>

<svg class="waveform {className}" viewBox="0 0 {bars * 6} 100" preserveAspectRatio="none" aria-hidden="true">
  <g class="track">
    {#each heights as h, i}
      <rect x={i * 6 + 1} y={50 - h * 46} width="3" height={h * 92} rx="1.5" />
    {/each}
  </g>
  <rect class="playhead" x="0" y="0" width="2" height="100" />
</svg>

<style>
  .waveform {
    display: block;
    fill: currentColor;
    overflow: visible;
  }

  .playhead {
    fill: var(--color-brand-text);
    opacity: 0.9;
  }

  @media (prefers-reduced-motion: no-preference) {
    .playhead {
      animation: sweep 9s linear infinite;
    }
  }

  @keyframes sweep {
    from {
      transform: translateX(0);
    }
    to {
      transform: translateX(var(--sweep, 576px));
    }
  }
</style>
