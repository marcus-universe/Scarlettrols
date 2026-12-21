<script lang="ts">
  import { asset } from "$app/paths"
  import {
    ALSA_SCARLETT_GUI_URL,
    ISSUES_URL,
    LICENSE_NAME,
    LICENSE_URL,
    RELEASES_URL,
    REPO_URL,
    VERSION,
  } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref } from "#lib/paths.ts"
  import Rich from "./Rich.svelte"
  import Wordmark from "./Wordmark.svelte"

  const i18n = useI18n()
</script>

<footer class="site-footer">
  <div class="wrap grid">
    <div class="about">
      <a class="brand" href={localeHref(i18n.locale, "home")}>
        <img src={asset("logo.svg")} alt="" width="32" height="32" loading="lazy" decoding="async" />
        <Wordmark />
      </a>
      <p>{i18n.m["footer.tagline"]}</p>
      <p class="small">
        <Rich
          text={i18n.m["footer.license"]}
          values={{ license: { href: LICENSE_URL, label: LICENSE_NAME } }}
        />
        v{VERSION}
      </p>
    </div>
    <nav aria-label={i18n.m["footer.pages"]}>
      <h2>{i18n.m["footer.pages"]}</h2>
      <ul>
        <li><a href={localeHref(i18n.locale, "home")}>{i18n.m["nav.home"]}</a></li>
        <li><a href={localeHref(i18n.locale, "docs")}>{i18n.m["nav.docs"]}</a></li>
        <li><a href={localeHref(i18n.locale, "download")}>{i18n.m["nav.download"]}</a></li>
      </ul>
    </nav>
    <nav aria-label={i18n.m["footer.project"]}>
      <h2>{i18n.m["footer.project"]}</h2>
      <ul>
        <li><a href={REPO_URL}>{i18n.m["footer.source"]}</a></li>
        <li><a href={RELEASES_URL}>{i18n.m["footer.releases"]}</a></li>
        <li><a href={ISSUES_URL}>{i18n.m["footer.issues"]}</a></li>
      </ul>
    </nav>
  </div>
  <div class="wrap legal">
    <p class="credit">
      <Rich
        text={i18n.m["footer.credit"]}
        values={{ project: { href: ALSA_SCARLETT_GUI_URL, label: "alsa-scarlett-gui" } }}
      />
    </p>
    <section class="disclaimer" aria-labelledby="disclaimer-title">
      <h2 id="disclaimer-title">{i18n.m["footer.disclaimerTitle"]}</h2>
      <p>{i18n.m["footer.disclaimer"]}</p>
    </section>
  </div>
</footer>

<style>
  .site-footer {
    margin-block-start: 4rem;
    border-block-start: 1px solid var(--line);
    background: var(--color-ink-950);
    padding-block: 3.5rem 2.5rem;
    color: var(--color-ink-300);
    font-size: 0.95rem;
  }

  .grid {
    display: grid;
    gap: 2.5rem;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr));
  }

  .about {
    grid-column: span 2;
    max-inline-size: 30rem;
  }

  @media (width < 40rem) {
    .about {
      grid-column: auto;
    }
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.55rem;
    font-size: 1.15rem;
    text-decoration: none;
  }

  h2 {
    font-size: 0.8rem;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--color-ink-50);
    margin-block: 0 0.8rem;
  }

  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 0.4rem;
  }

  a {
    color: var(--color-ink-100);
    text-underline-offset: 0.2em;
  }

  a:hover {
    color: #fff;
  }

  .small {
    font-size: 0.875rem;
  }

  .legal {
    margin-block-start: 2.5rem;
    padding-block-start: 1.75rem;
    border-block-start: 1px solid var(--line);
    display: grid;
    gap: 1rem;
  }

  .credit {
    margin: 0;
  }

  .disclaimer {
    padding: 1rem 1.25rem;
    border-radius: 0.75rem;
    border: 1px solid var(--color-ink-600);
    border-inline-start: 3px solid var(--color-brand);
    background: var(--color-ink-900);
  }

  .disclaimer h2 {
    margin-block-end: 0.4rem;
  }

  .disclaimer p {
    margin: 0;
    max-inline-size: 90ch;
  }
</style>
