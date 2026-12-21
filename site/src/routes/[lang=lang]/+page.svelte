<script lang="ts">
  import { asset } from "$app/paths"
  import FaderBank from "#lib/components/illustrations/FaderBank.svelte"
  import Knob from "#lib/components/illustrations/Knob.svelte"
  import LevelMeter from "#lib/components/illustrations/LevelMeter.svelte"
  import PatchCable from "#lib/components/illustrations/PatchCable.svelte"
  import Spectrum from "#lib/components/illustrations/Spectrum.svelte"
  import Waveform from "#lib/components/illustrations/Waveform.svelte"
  import Rich from "#lib/components/Rich.svelte"
  import Screenshot from "#lib/components/Screenshot.svelte"
  import Seo from "#lib/components/Seo.svelte"
  import Wordmark from "#lib/components/Wordmark.svelte"
  import { GITHUB_PATH } from "#lib/components/icons.ts"
  import { LICENSE_NAME, REPO_URL, THEMES } from "#lib/config.ts"
  import { LOCALES, LOCALE_NAMES, htmlLang, type MessageKey } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref } from "#lib/paths.ts"
  import { Toggle } from "@ui-sdk/svelte/toggle"

  const i18n = useI18n()
  const m = $derived(i18n.m)

  const features = [
    { id: "routing", icon: "M4 7h6l4 10h6M4 17h6l1.6-4M14.4 11 16 7h4" },
    { id: "mixer", icon: "M6 4v16M12 4v16M18 4v16M3.5 14h5M9.5 8h5M15.5 12h5" },
    { id: "inputs", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" },
    { id: "loopback", icon: "M17 7a7 7 0 1 0 2 5M17 3v4h4" },
    { id: "presets", icon: "M6 3h12v18l-6-4-6 4V3Z" },
    { id: "import", icon: "M12 3v12m0 0-4-4m4 4 4-4M4 17v3h16v-3" },
  ] as const

  const hardware = [
    { id: "alsa", icon: "M4 6h16v12H4zM8 10h2M8 14h8" },
    { id: "root", icon: "M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6l-8-3Zm-3 9 2 2 4-4" },
    { id: "demo", icon: "M8 5v14l11-7L8 5Z" },
    { id: "readonly", icon: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" },
  ] as const

  const path = [
    "home.hardware.diagramApp",
    "home.hardware.diagramAlsa",
    "home.hardware.diagramDriver",
    "home.hardware.diagramDevice",
  ] as const

  const key = (k: string) => k as MessageKey

  let paused = $state(false)
  $effect(() => {
    document.documentElement.toggleAttribute("data-motion-paused", paused)
  })
</script>

<Seo title={m["home.meta.title"]} description={m["home.meta.description"]} locale={i18n.locale} pageId="home" />

<section class="hero" aria-labelledby="hero-title">
  <div class="hero-bg" aria-hidden="true">
    <div class="grid-lines"></div>
    <Spectrum class="hero-spectrum" bands={64} />
  </div>

  <div class="wrap hero-inner">
    <div class="hero-copy">
      <p class="kicker">{m["home.hero.eyebrow"]}</p>
      <h1 id="hero-title">
        <img class="hero-logo" src={asset("logo.svg")} alt="" width="88" height="88" fetchpriority="high" />
        <Wordmark />
      </h1>
      <p class="pitch">{m["home.hero.pitch"]}</p>
      <p class="hero-text">{m["home.hero.text"]}</p>
      <div class="cta-row">
        <a class="btn btn-primary" href={localeHref(i18n.locale, "download")}>
          <svg viewBox="0 0 24 24" aria-hidden="true" class="stroke"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14" /></svg>
          {m["home.hero.download"]}
        </a>
        <a class="btn btn-ghost" href={localeHref(i18n.locale, "docs")}>{m["home.hero.docs"]}</a>
        <a class="btn btn-ghost" href={REPO_URL}>
          <svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d={GITHUB_PATH} /></svg>
          {m["home.hero.github"]}
        </a>
      </div>
      <p class="hero-meta">{i18n.t("home.hero.meta", { license: LICENSE_NAME })}</p>
    </div>

    <div class="hero-visual">
      <div class="deco deco-meters" aria-hidden="true">
        <LevelMeter level={0.78} />
        <LevelMeter level={0.66} delay={-0.6} />
      </div>
      <div class="deco deco-knob" aria-hidden="true"><Knob value={0.62} label="GAIN" /></div>
      <div class="deco deco-faders" aria-hidden="true"><FaderBank values={[0.7, 0.5, 0.82, 0.38]} /></div>
      <div class="hero-shot">
        <Screenshot id="control2Mixer" eager />
      </div>
      <Waveform class="hero-wave" bars={88} />
      <Toggle class="motion-toggle" bind:pressed={paused}>
        <svg viewBox="0 0 24 24" aria-hidden="true" class="fill"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
        <span>{m["home.motion.pause"]}</span>
      </Toggle>
    </div>
  </div>

  <dl class="wrap stats" aria-label={m["home.stats.label"]}>
    <div><dt>{m["home.stats.inputs"]}</dt><dd>25</dd></div>
    <div><dt>{m["home.stats.themes"]}</dt><dd>21</dd></div>
    <div><dt>{m["home.stats.languages"]}</dt><dd>10</dd></div>
    <div><dt>{m["home.stats.root"]}</dt><dd>0</dd></div>
  </dl>
</section>

<div class="cable-divider" aria-hidden="true">
  <PatchCable from={[30, 30]} to={[370, 150]} />
</div>

<section class="section" aria-labelledby="features-title">
  <div class="wrap">
    <p class="kicker">{m["home.features.kicker"]}</p>
    <h2 class="section-title" id="features-title">{m["home.features.title"]}</h2>
    <p class="section-lead">{m["home.features.text"]}</p>

    <div class="features">
      <ul class="feature-grid">
        {#each features as feature (feature.id)}
          <li class="card feature reveal">
            <span class="feature-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d={feature.icon} /></svg>
            </span>
            <h3>{m[key(`home.features.${feature.id}.title`)]}</h3>
            <p>{m[key(`home.features.${feature.id}.text`)]}</p>
          </li>
        {/each}
      </ul>
      <div class="feature-shot reveal">
        <Screenshot id="classicInputs" />
      </div>
    </div>
  </div>
</section>

<section class="section views" aria-labelledby="views-title">
  <div class="views-wave" aria-hidden="true"><Waveform bars={120} seed={7} /></div>
  <div class="wrap">
    <p class="kicker">{m["home.views.kicker"]}</p>
    <h2 class="section-title" id="views-title">{m["home.views.title"]}</h2>
    <p class="section-lead">{m["home.views.text"]}</p>
    <div class="view-pair">
      <article class="view-card reveal">
        <Screenshot id="classicRouting" />
        <h3><span class="badge">01</span>{m["home.views.classic"]}</h3>
        <p>{m["home.views.classicText"]}</p>
      </article>
      <article class="view-card reveal">
        <Screenshot id="control2Routing" />
        <h3><span class="badge">02</span>{m["home.views.control2"]}</h3>
        <p>{m["home.views.control2Text"]}</p>
      </article>
    </div>
  </div>
</section>

<section class="section patchbay" aria-labelledby="patchbay-title">
  <div class="wrap split">
    <div class="split-copy">
      <p class="kicker">{m["home.patchbay.kicker"]}</p>
      <h2 class="section-title" id="patchbay-title">{m["home.patchbay.title"]}</h2>
      <p class="section-lead">{m["home.patchbay.text"]}</p>
      <ul class="checks">
        <li>{m["home.patchbay.point1"]}</li>
        <li>{m["home.patchbay.point2"]}</li>
        <li>{m["home.patchbay.point3"]}</li>
      </ul>
      <div class="patch-deco" aria-hidden="true">
        <PatchCable from={[30, 40]} to={[250, 40]} color="#e31b23" />
        <PatchCable from={[60, 40]} to={[340, 40]} color="#8d8d98" />
        <PatchCable from={[120, 40]} to={[300, 40]} color="#f2b33d" />
      </div>
    </div>
    <div class="reveal">
      <Screenshot id="patchbay" />
    </div>
  </div>
</section>

<section class="section looks" aria-labelledby="looks-title">
  <div class="wrap">
    <p class="kicker">{m["home.looks.kicker"]}</p>
    <h2 class="section-title" id="looks-title">{m["home.looks.title"]}</h2>
    <p class="section-lead">{m["home.looks.text"]}</p>
    <div class="looks-shots">
      <div class="reveal looks-main"><Screenshot id="themesGrid" /></div>
      <div class="reveal looks-side"><Screenshot id="themePicker" /></div>
    </div>
    <div class="looks-lists">
      <div>
        <h3>{m["home.looks.themeFamilies"]}</h3>
        <ul class="chips">
          {#each THEMES as theme (theme.family)}
            <li>{theme.family}<span aria-hidden="true">&#8239;×{theme.count}</span><span class="visually-hidden"> ({theme.count})</span></li>
          {/each}
        </ul>
      </div>
      <div>
        <h3>{m["home.looks.languagesTitle"]}</h3>
        <p>{m["home.looks.languagesText"]}</p>
        <ul class="chips">
          {#each LOCALES as locale (locale)}
            <li lang={htmlLang(locale)}>{LOCALE_NAMES[locale]}</li>
          {/each}
        </ul>
      </div>
    </div>
  </div>
</section>

<section class="section hardware" aria-labelledby="hardware-title">
  <div class="wrap">
    <p class="kicker">{m["home.hardware.kicker"]}</p>
    <h2 class="section-title" id="hardware-title">{m["home.hardware.title"]}</h2>
    <p class="section-lead">{m["home.hardware.text"]}</p>

    <figure class="signal-path reveal">
      <figcaption>{m["home.hardware.diagram"]}</figcaption>
      <ol>
        {#each path as step, index (step)}
          <li>
            <span class="node-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span class="node-label">{m[step]}</span>
          </li>
        {/each}
      </ol>
    </figure>

    <ul class="hardware-grid">
      {#each hardware as item (item.id)}
        <li class="card hw reveal">
          <span class="feature-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d={item.icon} /></svg>
          </span>
          <h3>{m[key(`home.hardware.${item.id}.title`)]}</h3>
          <p>{m[key(`home.hardware.${item.id}.text`)]}</p>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="section final" aria-labelledby="cta-title">
  <div class="wrap">
    <div class="cta-panel">
      <div class="cta-deco" aria-hidden="true">
        <Spectrum bands={40} />
      </div>
      <div class="cta-knobs" aria-hidden="true">
        <Knob value={0.3} />
        <Knob value={0.75} />
      </div>
      <h2 class="section-title" id="cta-title">{m["home.cta.title"]}</h2>
      <p class="section-lead">{m["home.cta.text"]}</p>
      <div class="cta-row">
        <a class="btn btn-primary" href={localeHref(i18n.locale, "download")}>{m["home.cta.download"]}</a>
        <a class="btn btn-ghost" href={localeHref(i18n.locale, "docs")}>{m["home.cta.docs"]}</a>
      </div>
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;
    overflow: clip;
    padding-block: clamp(3rem, 2rem + 4vw, 6rem) 3rem;
    isolation: isolate;
  }

  .hero-bg {
    position: absolute;
    inset: 0;
    z-index: -1;
    background:
      radial-gradient(48rem 28rem at 78% 18%, rgb(227 27 35 / 0.22), transparent 70%),
      radial-gradient(36rem 24rem at 5% 90%, rgb(227 27 35 / 0.1), transparent 70%),
      linear-gradient(180deg, #101013, var(--color-ink-900) 70%);
  }

  .grid-lines {
    position: absolute;
    inset: 0;
    background-image:
      linear-gradient(rgb(255 255 255 / 0.035) 1px, transparent 1px),
      linear-gradient(90deg, rgb(255 255 255 / 0.035) 1px, transparent 1px);
    background-size: 3rem 3rem;
    mask-image: radial-gradient(ellipse 80% 70% at 60% 30%, black, transparent 75%);
  }

  .hero-bg :global(.hero-spectrum) {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    inline-size: 100%;
    block-size: 9rem;
    opacity: 0.35;
  }

  .hero-inner {
    display: grid;
    gap: clamp(2.5rem, 2rem + 3vw, 4rem);
    align-items: center;
  }

  @media (width >= 64rem) {
    .hero-inner {
      grid-template-columns: minmax(0, 1fr) minmax(0, 1.08fr);
    }
  }

  h1 {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 0.4em 0.35em;
    margin-block: 1rem 0.75rem;
    font-size: clamp(2.6rem, 1.6rem + 4.5vw, 5.25rem);
    line-height: 1;
  }

  .hero-logo {
    inline-size: 0.95em;
    block-size: 0.95em;
    filter: drop-shadow(0 0.5rem 1.5rem rgb(227 27 35 / 0.35));
  }

  .pitch {
    font-size: clamp(1.3rem, 1.05rem + 1vw, 1.75rem);
    font-weight: 700;
    line-height: 1.3;
    color: #fff;
    margin-block: 0 1rem;
    max-inline-size: 30ch;
    text-wrap: balance;
  }

  .hero-text {
    color: var(--color-ink-300);
    font-size: 1.1rem;
    max-inline-size: 52ch;
    margin-block: 0 2rem;
  }

  .cta-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .stroke {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .fill {
    fill: currentColor;
  }

  .hero-meta {
    margin-block: 1.25rem 0;
    font-family: var(--font-mono);
    font-size: 0.85rem;
    color: var(--color-ink-400);
  }

  .hero-visual {
    position: relative;
    padding: 2.5rem 1.5rem 3.5rem;
  }

  .hero-shot {
    position: relative;
    z-index: 1;
    max-inline-size: 40rem;
    margin-inline: auto;
  }

  @media (prefers-reduced-motion: no-preference) {
    .hero-shot {
      animation: float 9s ease-in-out infinite alternate;
    }
  }

  @keyframes float {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-10px);
    }
  }

  .deco {
    position: absolute;
    z-index: 2;
    padding: 0.75rem;
    border-radius: 0.9rem;
    background: color-mix(in oklab, var(--color-ink-800) 88%, transparent);
    border: 1px solid var(--color-ink-600);
    backdrop-filter: blur(8px);
    box-shadow: 0 1rem 2.5rem -1rem rgb(0 0 0 / 0.8);
  }

  .deco-meters {
    display: flex;
    gap: 0.35rem;
    inset-inline-start: 0;
    inset-block-start: 18%;
    inline-size: 3.4rem;
  }

  .deco-meters :global(svg) {
    inline-size: 100%;
    block-size: 9rem;
  }

  .deco-knob {
    inset-inline-end: 0;
    inset-block-start: 0;
    inline-size: 5.5rem;
  }

  .deco-faders {
    inset-inline-end: 6%;
    inset-block-end: 0.5rem;
    inline-size: 8.5rem;
  }

  .hero-visual :global(.hero-wave) {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 1.5rem;
    block-size: 3.5rem;
    inline-size: 100%;
    color: color-mix(in oklab, var(--color-ink-500) 70%, transparent);
    --sweep: 528px;
  }

  @media (width < 40rem) {
    .hero-visual {
      padding-inline: 0.5rem;
    }
    .deco-meters {
      inline-size: 2.6rem;
      inset-inline-start: -0.25rem;
    }
    .deco-meters :global(svg) {
      block-size: 6rem;
    }
    .deco-knob {
      inline-size: 4rem;
    }
    .deco-faders {
      inline-size: 6rem;
    }
  }

  .hero-visual :global(.motion-toggle) {
    position: absolute;
    inset-inline-start: 0;
    inset-block-end: -0.5rem;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-block-size: 2.25rem;
    padding: 0.3rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-850);
    color: var(--color-ink-100);
    font: inherit;
    font-size: 0.85rem;
    cursor: pointer;
  }

  .hero-visual :global(.motion-toggle[data-pressed]) {
    border-color: var(--color-brand-text);
    color: #fff;
  }

  .hero-visual :global(.motion-toggle svg) {
    inline-size: 0.9rem;
    block-size: 0.9rem;
  }

  @media (prefers-reduced-motion: reduce) {
    .hero-visual :global(.motion-toggle) {
      display: none;
    }
  }

  .stats {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 10rem), 1fr));
    gap: 1px;
    margin-block: 3rem 0;
    padding: 0;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--line);
  }

  .stats div {
    display: flex;
    flex-direction: column-reverse;
    padding: 1.25rem 1.5rem;
    background: var(--color-ink-850);
  }

  .stats dd {
    margin: 0;
    font-size: clamp(2rem, 1.6rem + 1.5vw, 2.75rem);
    font-weight: 800;
    font-family: var(--font-mono);
    color: #fff;
    line-height: 1.1;
  }

  .stats dt {
    color: var(--color-ink-300);
  }

  .cable-divider {
    inline-size: min(100% - 2.5rem, 30rem);
    margin-inline: auto;
    margin-block: 1rem -4rem;
    opacity: 0.8;
  }

  .features {
    display: grid;
    gap: 1.5rem;
    margin-block-start: 3rem;
    align-items: start;
  }

  @media (width >= 64rem) {
    .features {
      grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    }
    .feature-shot {
      position: sticky;
      inset-block-start: 6rem;
    }
  }

  .feature-grid,
  .hardware-grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 16rem), 1fr));
  }

  .feature,
  .hw {
    padding: 1.4rem 1.4rem 1.2rem;
    position: relative;
    overflow: hidden;
  }

  .feature::after,
  .hw::after {
    content: "";
    position: absolute;
    inset-inline: 1.4rem;
    inset-block-start: 0;
    block-size: 2px;
    background: linear-gradient(90deg, var(--color-brand), transparent);
    opacity: 0.8;
  }

  .feature h3,
  .hw h3 {
    margin-block: 0.9rem 0.4rem;
    font-size: 1.1rem;
  }

  .feature p,
  .hw p {
    margin: 0;
    color: var(--color-ink-300);
  }

  .feature-icon {
    display: grid;
    place-items: center;
    inline-size: 2.6rem;
    block-size: 2.6rem;
    border-radius: 0.7rem;
    background: color-mix(in oklab, var(--color-brand) 16%, var(--color-ink-800));
    border: 1px solid color-mix(in oklab, var(--color-brand) 45%, var(--color-ink-600));
    color: #ff7a80;
  }

  .feature-icon svg {
    inline-size: 1.35rem;
    block-size: 1.35rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .views {
    background: linear-gradient(180deg, transparent, var(--color-ink-850) 30%, var(--color-ink-850) 70%, transparent);
  }

  .views-wave {
    position: absolute;
    inset-inline: 0;
    inset-block-start: 2rem;
    block-size: 5rem;
    color: rgb(255 255 255 / 0.05);
    pointer-events: none;
  }

  .views-wave :global(svg) {
    inline-size: 100%;
    block-size: 100%;
    --sweep: 720px;
  }

  .view-pair {
    display: grid;
    gap: 2rem;
    margin-block-start: 3rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
  }

  .view-card h3 {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    margin-block: 1.4rem 0.5rem;
    font-size: 1.35rem;
  }

  .view-card p {
    margin: 0;
    color: var(--color-ink-300);
    max-inline-size: 55ch;
  }

  .badge {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    padding: 0.2rem 0.5rem;
    border-radius: 0.4rem;
    border: 1px solid var(--color-brand);
    color: #ff7a80;
  }

  .split {
    display: grid;
    gap: 3rem;
    align-items: center;
  }

  @media (width >= 64rem) {
    .split {
      grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
    }
  }

  .checks {
    list-style: none;
    padding: 0;
    margin: 1.75rem 0 0;
    display: grid;
    gap: 0.7rem;
  }

  .checks li {
    display: flex;
    gap: 0.75rem;
    align-items: baseline;
  }

  .checks li::before {
    content: "";
    flex: none;
    inline-size: 0.7rem;
    block-size: 0.7rem;
    border-radius: 50%;
    border: 2px solid var(--color-brand);
    box-shadow: inset 0 0 0 2px var(--color-ink-900), inset 0 0 0 6px var(--color-brand);
    translate: 0 0.05rem;
  }

  .patch-deco {
    display: grid;
    margin-block-start: 1.5rem;
    max-inline-size: 22rem;
  }

  .patch-deco :global(svg) {
    grid-area: 1 / 1;
  }

  .looks-shots {
    display: grid;
    gap: 1.5rem;
    margin-block-start: 3rem;
    align-items: center;
  }

  @media (width >= 64rem) {
    .looks-shots {
      grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    }
  }

  .looks-lists {
    display: grid;
    gap: 2rem;
    margin-block-start: 2.5rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  }

  .looks-lists h3 {
    font-size: 1.1rem;
    margin-block: 0 0.75rem;
  }

  .looks-lists p {
    color: var(--color-ink-300);
    margin-block: 0 1rem;
  }

  .chips {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .chips li {
    padding: 0.35rem 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-800);
    font-size: 0.92rem;
  }

  .chips li span[aria-hidden] {
    color: var(--color-ink-400);
    font-family: var(--font-mono);
    font-size: 0.85em;
  }

  .signal-path {
    margin: 3rem 0 2rem;
    padding: 1.5rem;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background:
      radial-gradient(30rem 10rem at 50% 0%, rgb(227 27 35 / 0.08), transparent),
      var(--color-ink-850);
  }

  .signal-path figcaption {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-ink-400);
    margin-block-end: 1rem;
  }

  .signal-path ol {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    gap: 1.5rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    position: relative;
  }

  .signal-path li {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 1rem;
    border-radius: 0.75rem;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-800);
  }

  .signal-path li:not(:last-child)::after {
    content: "";
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: 100%;
    inline-size: 1.5rem;
    block-size: 3px;
    border-radius: 2px;
    background: var(--color-brand);
  }

  @media (width < 48rem) {
    .signal-path li:not(:last-child)::after {
      inset-block-start: 100%;
      inset-inline-start: 1.5rem;
      inline-size: 3px;
      block-size: 1.5rem;
    }
  }

  .node-index {
    font-family: var(--font-mono);
    font-size: 0.8rem;
    color: #ff7a80;
  }

  .node-label {
    font-weight: 700;
  }

  .cta-panel {
    position: relative;
    overflow: hidden;
    padding: clamp(2.5rem, 2rem + 3vw, 4.5rem);
    border-radius: 1.5rem;
    border: 1px solid color-mix(in oklab, var(--color-brand) 40%, var(--color-ink-600));
    background:
      radial-gradient(40rem 20rem at 85% 120%, rgb(227 27 35 / 0.35), transparent 70%),
      linear-gradient(135deg, var(--color-ink-800), var(--color-ink-900));
    isolation: isolate;
  }

  .cta-panel .section-title {
    margin-block-start: 0;
  }

  .cta-panel .section-lead {
    margin-block-end: 2rem;
  }

  .cta-deco {
    position: absolute;
    inset-inline: 0;
    inset-block-end: 0;
    z-index: -1;
    opacity: 0.4;
  }

  .cta-deco :global(svg) {
    inline-size: 100%;
    block-size: 7rem;
  }

  .cta-knobs {
    position: absolute;
    inset-block-start: 1.5rem;
    inset-inline-end: 1.5rem;
    display: flex;
    gap: 0.75rem;
    z-index: -1;
    opacity: 0.85;
  }

  .cta-knobs :global(svg) {
    inline-size: 4.5rem;
  }

  @media (width < 48rem) {
    .cta-knobs {
      display: none;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    @supports ((animation-timeline: view()) and (animation-range: entry)) {
      @keyframes reveal {
        from {
          opacity: 0;
          transform: translateY(1.5rem);
        }
      }

      .reveal {
        animation: reveal linear both;
        animation-timeline: view();
        animation-range: entry 0% entry 60%;
      }
    }
  }
</style>
