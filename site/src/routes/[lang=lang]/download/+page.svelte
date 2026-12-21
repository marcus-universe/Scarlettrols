<script lang="ts">
  import DistroPicker from "#lib/components/DistroPicker.svelte"
  import LevelMeter from "#lib/components/illustrations/LevelMeter.svelte"
  import Waveform from "#lib/components/illustrations/Waveform.svelte"
  import Rich from "#lib/components/Rich.svelte"
  import Seo from "#lib/components/Seo.svelte"
  import SourceBuild from "#lib/components/SourceBuild.svelte"
  import { RELEASES_URL, VERSION } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref } from "#lib/paths.ts"

  const i18n = useI18n()
  const m = $derived(i18n.m)
</script>

<Seo
  title={m["download.meta.title"]}
  description={m["download.meta.description"]}
  locale={i18n.locale}
  pageId="download"
/>

<header class="page-head">
  <div class="head-deco" aria-hidden="true">
    <Waveform bars={110} seed={11} />
  </div>
  <div class="wrap head-inner">
    <div>
      <p class="kicker">v{VERSION} · x86_64</p>
      <h1>{m["download.title"]}</h1>
      <p class="section-lead">{i18n.t("download.intro", { version: VERSION })}</p>
      <a class="btn btn-ghost" href={RELEASES_URL}>{m["download.allReleases"]}</a>
    </div>
    <div class="meters" aria-hidden="true">
      <LevelMeter level={0.8} />
      <LevelMeter level={0.7} delay={-0.4} />
      <LevelMeter level={0.55} delay={-0.9} />
      <LevelMeter level={0.62} delay={-1.3} />
    </div>
  </div>
</header>

<div class="wrap content">
  <section aria-labelledby="install-title">
    <h2 id="install-title" class="h2">{m["download.choose"]}</h2>
    <DistroPicker />
    <p class="notice" role="note">{m["download.notice"]}</p>
  </section>

  <section class="after card" aria-labelledby="after-title">
    <h2 id="after-title">{m["download.afterTitle"]}</h2>
    <p>
      <Rich
        text={m["download.afterText"]}
        values={{ link: { href: localeHref(i18n.locale, "docs", "#troubleshooting"), label: m["download.afterLink"] } }}
      />
    </p>
    <h3>{m["download.req.title"]}</h3>
    <p>{m["download.req.text"]}</p>
  </section>

  <section id="source" aria-labelledby="source-title">
    <h2 id="source-title" class="h2">{m["download.source.title"]}</h2>
    <p class="section-lead">{m["download.source.text"]}</p>
    <SourceBuild />
  </section>
</div>

<style>
  .page-head {
    position: relative;
    overflow: clip;
    padding-block: clamp(3rem, 2rem + 4vw, 5rem) 2.5rem;
    border-block-end: 1px solid var(--line);
    background: radial-gradient(40rem 20rem at 80% 0%, rgb(227 27 35 / 0.2), transparent 70%);
  }

  .head-deco {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    block-size: 4rem;
    color: rgb(255 255 255 / 0.06);
  }

  .head-deco :global(svg) {
    inline-size: 100%;
    block-size: 100%;
    --sweep: 660px;
  }

  .head-inner {
    display: flex;
    justify-content: space-between;
    align-items: end;
    gap: 2rem;
  }

  h1 {
    font-size: clamp(2.2rem, 1.6rem + 3vw, 3.75rem);
    margin-block: 0.75rem 1rem;
  }

  .head-inner .section-lead {
    margin-block-end: 1.5rem;
  }

  .meters {
    display: flex;
    gap: 0.4rem;
    padding: 0.8rem;
    border-radius: 0.9rem;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-850);
    flex: none;
  }

  .meters :global(svg) {
    inline-size: 0.9rem;
    block-size: 9rem;
  }

  @media (width < 48rem) {
    .meters {
      display: none;
    }
  }

  .content {
    display: grid;
    gap: 4rem;
    padding-block: 3rem 2rem;
  }

  .h2 {
    font-size: clamp(1.5rem, 1.2rem + 1vw, 2rem);
    margin-block: 0 1.25rem;
  }

  .notice {
    margin-block: 1rem 0;
    padding: 0.85rem 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--color-ink-600);
    border-inline-start: 3px solid var(--color-amber);
    color: var(--color-ink-300);
    font-size: 0.95rem;
  }

  .after {
    padding: clamp(1.25rem, 1rem + 1.5vw, 2rem);
  }

  .after h2 {
    margin-block: 0 0.5rem;
    font-size: 1.35rem;
  }

  .after h3 {
    margin-block: 1.5rem 0.4rem;
    font-size: 1.05rem;
  }

  .after p {
    margin: 0;
    color: var(--color-ink-300);
  }

  .after :global(a) {
    color: #fff;
  }

  #source .section-lead {
    margin-block: 0 1.5rem;
  }
</style>
