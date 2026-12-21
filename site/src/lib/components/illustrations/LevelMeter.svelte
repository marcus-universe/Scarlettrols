<script lang="ts">
  interface Props {
    class?: string
    segments?: number
    level?: number
    delay?: number
  }
  let { class: className = "", segments = 18, level = 0.7, delay = 0 }: Props = $props()

  const cells = $derived(
    Array.from({ length: segments }, (_, i) => {
      const pos = i / (segments - 1)
      return { pos, tone: pos > 0.88 ? "clip" : pos > 0.7 ? "hot" : "ok" }
    }),
  )
</script>

<svg
  class="meter {className}"
  viewBox="0 0 14 {segments * 8}"
  aria-hidden="true"
  style:--level={level}
  style:--delay="{delay}s"
>
  <g class="lit">
    {#each cells as cell, i}
      <rect x="0" y={(segments - 1 - i) * 8} width="14" height="6" rx="1.5" class={cell.tone} />
    {/each}
  </g>
  <rect class="mask" x="0" y="0" width="14" height={segments * 8} />
</svg>

<style>
  .meter {
    display: block;
    overflow: hidden;
  }

  .ok {
    fill: var(--color-signal);
  }
  .hot {
    fill: var(--color-amber);
  }
  .clip {
    fill: var(--color-brand);
  }

  .mask {
    fill: var(--color-ink-850);
    opacity: 0.82;
    transform-box: fill-box;
    transform-origin: top;
    transform: scaleY(calc(1 - var(--level)));
  }

  @media (prefers-reduced-motion: no-preference) {
    .mask {
      animation: bounce 1.6s ease-in-out infinite alternate;
      animation-delay: var(--delay);
    }
  }

  @keyframes bounce {
    0% {
      transform: scaleY(calc(1 - var(--level)));
    }
    35% {
      transform: scaleY(calc(0.92 - var(--level) * 0.7));
    }
    60% {
      transform: scaleY(calc(1.05 - var(--level)));
    }
    100% {
      transform: scaleY(calc(0.98 - var(--level) * 0.85));
    }
  }
</style>
