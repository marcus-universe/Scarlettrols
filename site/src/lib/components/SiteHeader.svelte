<script lang="ts">
  import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/svelte/popover"
  import { asset } from "$app/paths"
  import { REPO_URL } from "#lib/config.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref, type PageId } from "#lib/paths.ts"
  import { GITHUB_PATH } from "./icons"
  import LanguageMenu from "./LanguageMenu.svelte"
  import Wordmark from "./Wordmark.svelte"

  interface Props {
    pageId: PageId
  }

  let { pageId }: Props = $props()
  const i18n = useI18n()

  const links = $derived([
    { id: "home" as const, label: i18n.m["nav.home"] },
    { id: "docs" as const, label: i18n.m["nav.docs"] },
    { id: "download" as const, label: i18n.m["nav.download"] },
  ])

  let menuOpen = $state(false)
</script>

<a class="skip-link" href="#content">{i18n.m["a11y.skip"]}</a>

<header class="site-header">
  <div class="wrap bar">
    <a class="brand" href={localeHref(i18n.locale, "home")}>
      <img src={asset("logo.svg")} alt="" width="36" height="36" />
      <Wordmark />
    </a>

    <nav class="nav-wide" aria-label={i18n.m["nav.label"]}>
      <ul>
        {#each links as link (link.id)}
          <li>
            <a href={localeHref(i18n.locale, link.id)} aria-current={link.id === pageId ? "page" : undefined}
              >{link.label}</a
            >
          </li>
        {/each}
      </ul>
    </nav>

    <div class="actions">
      <LanguageMenu {pageId} />
      <a class="icon-link" href={REPO_URL} aria-label={i18n.m["nav.github"]}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d={GITHUB_PATH} /></svg>
      </a>
      <Popover bind:open={menuOpen}>
        <PopoverTrigger class="menu-button">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          <span>{i18n.m["nav.menu"]}</span>
        </PopoverTrigger>
        <PopoverContent class="menu-panel" align="end" sideOffset={10} aria-label={i18n.m["nav.menu"]}>
          <nav aria-label={i18n.m["nav.label"]}>
            <ul>
              {#each links as link (link.id)}
                <li>
                  <a
                    href={localeHref(i18n.locale, link.id)}
                    aria-current={link.id === pageId ? "page" : undefined}
                    onclick={() => (menuOpen = false)}>{link.label}</a
                  >
                </li>
              {/each}
            </ul>
          </nav>
        </PopoverContent>
      </Popover>
    </div>
  </div>
</header>

<style>
  .skip-link {
    position: fixed;
    inset-block-start: 0.75rem;
    inset-inline-start: 0.75rem;
    z-index: 100;
    padding: 0.6rem 1rem;
    border-radius: 0.5rem;
    background: #fff;
    color: #000;
    font-weight: 700;
    translate: 0 -200%;
  }

  .skip-link:focus-visible {
    translate: 0 0;
  }

  .site-header {
    position: sticky;
    inset-block-start: 0;
    z-index: 50;
    background: color-mix(in oklab, var(--color-ink-900) 82%, transparent);
    backdrop-filter: blur(14px) saturate(1.4);
    border-block-end: 1px solid var(--line);
  }

  .bar {
    display: flex;
    align-items: center;
    gap: 1rem;
    min-block-size: 4rem;
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-size: 1.2rem;
    text-decoration: none;
    margin-inline-end: auto;
  }

  .brand img {
    inline-size: 2.25rem;
    block-size: 2.25rem;
  }

  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .nav-wide ul {
    display: flex;
    gap: 0.25rem;
  }

  .nav-wide a,
  :global(.menu-panel) a {
    display: block;
    padding: 0.5rem 0.85rem;
    border-radius: 999px;
    color: var(--color-ink-300);
    text-decoration: none;
    font-weight: 600;
    transition:
      color 0.15s,
      background-color 0.15s;
  }

  .nav-wide a:hover,
  :global(.menu-panel) a:hover {
    color: #fff;
    background: var(--color-ink-750);
  }

  .nav-wide a[aria-current="page"],
  :global(.menu-panel) a[aria-current="page"] {
    color: #fff;
    text-decoration: underline;
    text-decoration-color: var(--color-brand);
    text-decoration-thickness: 2px;
    text-underline-offset: 0.45em;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .icon-link {
    display: grid;
    place-items: center;
    inline-size: 2.5rem;
    block-size: 2.5rem;
    border-radius: 999px;
    color: var(--color-ink-100);
    border: 1px solid var(--color-ink-500);
  }

  .icon-link:hover {
    border-color: var(--color-ink-300);
    color: #fff;
  }

  .icon-link svg {
    inline-size: 1.2rem;
    block-size: 1.2rem;
    fill: currentColor;
  }

  :global(.menu-button) {
    display: inline-flex;
    align-items: center;
    gap: 0.4rem;
    min-block-size: 2.5rem;
    padding-inline: 0.8rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-850);
    color: var(--color-ink-50);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 650;
    cursor: pointer;
  }

  :global(.menu-button) svg {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
  }

  :global(.menu-panel) {
    min-inline-size: 13rem;
    padding: 0.5rem;
    border-radius: 0.9rem;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-800);
    box-shadow: 0 1.5rem 3rem -1rem rgb(0 0 0 / 0.7);
    transition: opacity 0.15s;
  }

  :global(.menu-panel:is([data-starting-style], [data-ending-style])) {
    opacity: 0;
  }

  :global(.menu-panel) ul {
    display: grid;
    gap: 0.15rem;
  }

  @media (width < 48rem) {
    .nav-wide {
      display: none;
    }
  }

  @media (width >= 48rem) {
    :global(.menu-button) {
      display: none;
    }
  }

  @media (width < 26rem) {
    .brand :global(.wordmark) {
      font-size: 1.05rem;
    }
    :global(.menu-button) span {
      position: absolute;
      clip-path: inset(50%);
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .skip-link {
      transition: translate 0.15s;
    }
  }
</style>
