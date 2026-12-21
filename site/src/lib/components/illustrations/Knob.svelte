<script lang="ts">
  interface Props {
    class?: string
    value?: number
    label?: string
  }
  let { class: className = "", value = 0.65, label = "" }: Props = $props()
  const angle = $derived(-135 + value * 270)
  const arc = $derived.by(() => {
    const r = 40
    const start = (-225 * Math.PI) / 180
    const end = ((-225 + value * 270) * Math.PI) / 180
    const large = value * 270 > 180 ? 1 : 0
    return `M ${50 + r * Math.cos(start)} ${50 + r * Math.sin(start)} A ${r} ${r} 0 ${large} 1 ${50 + r * Math.cos(end)} ${50 + r * Math.sin(end)}`
  })
</script>

<svg class="knob {className}" viewBox="0 0 100 {label ? 116 : 100}" aria-hidden="true">
  <circle cx="50" cy="50" r="40" class="track" />
  <path d={arc} class="value" />
  <circle cx="50" cy="50" r="29" class="cap" />
  <g class="pointer" style:--angle="{angle}deg">
    <line x1="50" y1="50" x2="50" y2="27" />
  </g>
  {#if label}<text x="50" y="113" text-anchor="middle">{label}</text>{/if}
</svg>

<style>
  .knob {
    display: block;
    overflow: visible;
  }
  .track {
    fill: none;
    stroke: var(--color-ink-600);
    stroke-width: 6;
    stroke-dasharray: 188.5 62.8;
    transform: rotate(135deg);
    transform-origin: 50px 50px;
  }
  .value {
    fill: none;
    stroke: var(--color-brand);
    stroke-width: 6;
    stroke-linecap: round;
  }
  .cap {
    fill: var(--color-ink-700);
    stroke: var(--color-ink-500);
    stroke-width: 1.5;
  }
  .pointer {
    transform-origin: 50px 50px;
    transform: rotate(var(--angle));
  }
  .pointer line {
    stroke: #fff;
    stroke-width: 4;
    stroke-linecap: round;
  }
  text {
    font: 700 11px var(--font-mono);
    fill: var(--color-ink-400);
    letter-spacing: 0.1em;
  }

  @media (prefers-reduced-motion: no-preference) {
    .pointer {
      animation: turn 7s ease-in-out infinite alternate;
    }
  }

  @keyframes turn {
    from {
      transform: rotate(calc(var(--angle) - 30deg));
    }
    to {
      transform: rotate(calc(var(--angle) + 20deg));
    }
  }
</style>
