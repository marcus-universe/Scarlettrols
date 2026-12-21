<script lang="ts">
  import {
    Dialog,
    DialogBackdrop,
    DialogClose,
    DialogContent,
    type DialogContentState,
    DialogTitle,
  } from "@ui-sdk/svelte/dialog"
  import { asset } from "$app/paths"
  import { SCREENSHOTS, type ScreenshotId } from "#lib/config.ts"
  import type { MessageKey } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import type { LightboxController } from "#lib/lightbox.ts"

  interface Props {
    controller: LightboxController
  }

  let { controller }: Props = $props()
  const i18n = useI18n()

  const titleKey = (id: ScreenshotId) => `shot.${id}.title` as MessageKey
  const altKey = (id: ScreenshotId) => `shot.${id}.alt` as MessageKey
</script>

<Dialog {controller}>
  <DialogBackdrop class="lightbox-backdrop" />
  <DialogContent class="lightbox" keepMounted>
    {#snippet children(state: DialogContentState<ScreenshotId>)}
      <div class="lightbox-head">
        <DialogTitle class="lightbox-title"
          >{state.payload ? i18n.m[titleKey(state.payload)] : i18n.m["shot.dialogFallback"]}</DialogTitle
        >
        <DialogClose class="lightbox-close" aria-label={i18n.m["shot.close"]}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </DialogClose>
      </div>
      {#if state.payload}
        <img
          src={asset(SCREENSHOTS[state.payload].src)}
          alt={i18n.m[altKey(state.payload)]}
          width={SCREENSHOTS[state.payload].width}
          height={SCREENSHOTS[state.payload].height}
          decoding="async"
        />
      {/if}
    {/snippet}
  </DialogContent>
</Dialog>

<style>
  :global(.lightbox-backdrop) {
    position: fixed;
    inset: 0;
    background: rgb(4 4 6 / 0.82);
    backdrop-filter: blur(6px);
    transition: opacity 0.2s;
  }

  :global(.lightbox-backdrop:is([data-starting-style], [data-ending-style])) {
    opacity: 0;
  }

  /* ui-sdk resets popover content to inset: auto and margin: 0, which leaves the top-layer
     content at its static position far below the viewport. Center it explicitly. */
  :global(.lightbox) {
    position: fixed;
    inset: 0;
    margin: auto;
    inline-size: fit-content;
    block-size: fit-content;
    max-inline-size: calc(100dvw - 2rem);
    max-block-size: calc(100dvh - 2rem);
    padding: 0.75rem;
    border-radius: 1rem;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-850);
    color: var(--color-ink-100);
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    overscroll-behavior: contain;
    transition: opacity 0.2s;
  }

  :global(.lightbox:is([data-starting-style], [data-ending-style])) {
    opacity: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    :global(.lightbox) {
      transition:
        opacity 0.2s,
        scale 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    :global(.lightbox:is([data-starting-style], [data-ending-style])) {
      scale: 0.96;
    }
  }

  .lightbox-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding-inline-start: 0.4rem;
  }

  :global(.lightbox-title) {
    margin: 0;
    font-size: 1.05rem;
    font-weight: 650;
  }

  :global(.lightbox-close) {
    display: grid;
    place-items: center;
    min-inline-size: 2.5rem;
    min-block-size: 2.5rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-800);
    color: var(--color-ink-50);
    cursor: pointer;
  }

  :global(.lightbox-close:hover) {
    border-color: var(--color-ink-300);
  }

  :global(.lightbox-close) svg {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  img {
    display: block;
    inline-size: auto;
    block-size: auto;
    max-inline-size: min(100dvw - 3.6rem, 110rem);
    max-block-size: calc(100dvh - 7rem);
    border-radius: 0.6rem;
  }
</style>
