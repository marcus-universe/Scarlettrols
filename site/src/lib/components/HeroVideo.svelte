<script lang="ts">
  import { asset } from "$app/paths"
  import { HERO_VIDEO } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"

  const i18n = useI18n()
  let video = $state<HTMLVideoElement>()
  let paused = $state(false)

  // No autoplay attribute: the prerendered page can't know the motion preference, so the
  // poster stays until script decides, and reduced-motion users never download the loop.
  $effect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) paused = true
  })

  $effect(() => {
    if (!video) return
    if (paused) video.pause()
    else video.play().catch(() => {})
  })

  $effect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused)
    return () => document.documentElement.removeAttribute("data-motion-paused")
  })
</script>

<svelte:head>
  <link rel="preload" as="image" href={asset(HERO_VIDEO.poster)} type="image/webp" fetchpriority="high" />
</svelte:head>

<div class="hero-video">
  <video
    bind:this={video}
    width={HERO_VIDEO.width}
    height={HERO_VIDEO.height}
    poster={asset(HERO_VIDEO.poster)}
    preload="none"
    muted
    loop
    playsinline
    disablepictureinpicture
    aria-label={i18n.m["home.video.label"]}
  >
    <source src={asset(HERO_VIDEO.webm)} type="video/webm" />
    <source src={asset(HERO_VIDEO.mp4)} type="video/mp4" />
  </video>
  <button type="button" class="video-toggle" onclick={() => (paused = !paused)}>
    {#if !paused}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
      <span>{i18n.m["home.video.pause"]}</span>
    {:else}
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7L8 5Z" /></svg>
      <span>{i18n.m["home.video.play"]}</span>
    {/if}
  </button>
</div>

<style>
  .hero-video {
    position: relative;
    border: 1px solid var(--color-ink-600);
    border-radius: var(--radius);
    background: var(--color-ink-950);
    overflow: hidden;
    box-shadow:
      0 1.5rem 4rem -1.5rem rgb(0 0 0 / 0.8),
      0 0 0 1px rgb(255 255 255 / 0.03) inset;
  }

  video {
    display: block;
    inline-size: 100%;
    block-size: auto;
    aspect-ratio: 1265 / 1022;
    object-fit: cover;
  }

  .video-toggle {
    position: absolute;
    inset-inline-start: 0.75rem;
    inset-block-end: 0.75rem;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-block-size: 2.5rem;
    padding: 0.35rem 0.9rem 0.35rem 0.75rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: rgb(12 12 14 / 0.88);
    color: var(--color-ink-50);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 600;
    cursor: pointer;
    transition: border-color 0.15s;
  }

  .video-toggle:hover {
    border-color: var(--color-ink-300);
  }

  svg {
    inline-size: 0.95rem;
    block-size: 0.95rem;
    fill: currentColor;
  }

  @media (forced-colors: active) {
    .video-toggle {
      border-color: ButtonText;
    }
  }
</style>
