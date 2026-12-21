<script lang="ts">
  interface Props {
    class?: string
    bands?: number
  }
  let { class: className = "", bands = 48 }: Props = $props()
  const uid = $props.id()

  const levels = $derived(
    Array.from({ length: bands }, (_, i) => {
      const t = i / bands
      const curve = 0.85 * Math.exp(-((t - 0.18) ** 2) / 0.05) + 0.45 * Math.exp(-((t - 0.6) ** 2) / 0.08)
      return Math.min(1, 0.12 + curve + 0.12 * Math.abs(Math.sin(i * 1.7)))
    }),
  )
</script>

<svg class="spectrum {className}" viewBox="0 0 {bands * 10} 120" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="spectrum-{uid}" x1="0" x2="0" y1="1" y2="0">
      <stop offset="0" stop-color="#e31b23" stop-opacity="0.15" />
      <stop offset="0.7" stop-color="#e31b23" stop-opacity="0.55" />
      <stop offset="1" stop-color="#ff6a70" stop-opacity="0.9" />
    </linearGradient>
  </defs>
  {#each levels as level, i}
    <rect
      fill="url(#spectrum-{uid})"
      x={i * 10 + 1}
      y={120 - level * 118}
      width="7"
      height={level * 118}
      rx="1"
      style:--d="{(i % 7) * -0.37}s"
    />
  {/each}
</svg>

<style>
  .spectrum {
    display: block;
  }
  rect {
    transform-box: fill-box;
    transform-origin: bottom;
  }

  @media (prefers-reduced-motion: no-preference) {
    rect {
      animation: band 2.4s ease-in-out infinite alternate;
      animation-delay: var(--d);
    }
  }

  @keyframes band {
    from {
      transform: scaleY(1);
    }
    to {
      transform: scaleY(0.55);
    }
  }
</style>
