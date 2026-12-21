<script lang="ts">
  import { DialogTrigger } from "@ui-sdk/svelte/dialog"
  import { asset } from "$app/paths"
  import { SCREENSHOTS, type ScreenshotId } from "#lib/config.ts"
  import type { MessageKey } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { getLightbox } from "#lib/lightbox.ts"

  interface Props {
    id: ScreenshotId
    eager?: boolean
    class?: string
  }

  let { id, eager = false, class: className = "" }: Props = $props()
  const i18n = useI18n()
  const lightbox = getLightbox()
  const shot = $derived(SCREENSHOTS[id])
  const title = $derived(i18n.m[`shot.${id}.title` as MessageKey])
</script>

<DialogTrigger
  controller={lightbox}
  payload={id}
  class="shot {className}"
  aria-label={i18n.t("shot.enlarge", { title })}
>
  <img
    src={asset(shot.src)}
    alt={i18n.m[`shot.${id}.alt` as MessageKey]}
    width={shot.width}
    height={shot.height}
    loading={eager ? undefined : "lazy"}
    fetchpriority={eager ? "high" : undefined}
    decoding="async"
  />
  <span class="zoom" aria-hidden="true">
    <svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M10.5 8v5M8 10.5h5" /></svg>
  </span>
</DialogTrigger>

<style>
  :global(.shot) {
    position: relative;
    display: block;
    inline-size: 100%;
    padding: 0;
    border: 1px solid var(--color-ink-600);
    border-radius: var(--radius);
    background: var(--color-ink-950);
    overflow: hidden;
    cursor: zoom-in;
    box-shadow:
      0 1.5rem 4rem -1.5rem rgb(0 0 0 / 0.8),
      0 0 0 1px rgb(255 255 255 / 0.03) inset;
    transition: border-color 0.2s;
  }

  :global(.shot:hover) {
    border-color: var(--color-ink-500);
  }

  img {
    display: block;
    inline-size: 100%;
    block-size: auto;
  }

  .zoom {
    position: absolute;
    inset-block-end: 0.75rem;
    inset-inline-end: 0.75rem;
    display: grid;
    place-items: center;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    border-radius: 999px;
    background: rgb(12 12 14 / 0.85);
    border: 1px solid var(--color-ink-500);
    color: var(--color-ink-50);
    opacity: 0.85;
    transition: opacity 0.2s;
  }

  :global(.shot:hover) .zoom,
  :global(.shot:focus-visible) .zoom {
    opacity: 1;
  }

  svg {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }
</style>
