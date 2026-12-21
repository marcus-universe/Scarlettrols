<script lang="ts">
  import { Menu, MenuContent, MenuItem, MenuTrigger } from "@ui-sdk/svelte/menu"
  import { LOCALES, LOCALE_NAMES, htmlLang } from "#lib/i18n/index.ts"
  import { useI18n } from "#lib/i18n/use.svelte.ts"
  import { localeHref, type PageId } from "#lib/paths.ts"

  interface Props {
    pageId: PageId
  }

  let { pageId }: Props = $props()
  const i18n = useI18n()
</script>

<Menu>
  <MenuTrigger
    class="lang-trigger"
    aria-label={i18n.t("nav.languageCurrent", { language: LOCALE_NAMES[i18n.locale] })}
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"
      ><circle cx="12" cy="12" r="9" /><path
        d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"
      /></svg
    >
    <span class="code" aria-hidden="true">{i18n.locale.toUpperCase()}</span>
    <svg viewBox="0 0 24 24" aria-hidden="true" class="chevron"><path d="m7 10 5 5 5-5" /></svg>
  </MenuTrigger>
  <MenuContent class="lang-menu" align="end" sideOffset={8}>
    {#each LOCALES as locale (locale)}
      <MenuItem label={LOCALE_NAMES[locale]} class="lang-item">
        {#snippet render({ props })}
          <a
            {...props}
            href={localeHref(locale, pageId)}
            hreflang={htmlLang(locale)}
            lang={htmlLang(locale)}
            aria-current={locale === i18n.locale ? "true" : undefined}
          >
            <span>{LOCALE_NAMES[locale]}</span>
            <span class="tag" aria-hidden="true">{locale.toUpperCase()}</span>
          </a>
        {/snippet}
      </MenuItem>
    {/each}
  </MenuContent>
</Menu>

<style>
  :global(.lang-trigger) {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    min-block-size: 2.5rem;
    padding-inline: 0.7rem;
    border-radius: 999px;
    border: 1px solid var(--color-ink-500);
    background: var(--color-ink-850);
    color: var(--color-ink-50);
    font: inherit;
    font-size: 0.85rem;
    font-weight: 650;
    cursor: pointer;
  }

  :global(.lang-trigger:hover),
  :global(.lang-trigger[data-open]) {
    border-color: var(--color-ink-300);
  }

  svg {
    inline-size: 1.1rem;
    block-size: 1.1rem;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .chevron {
    inline-size: 0.9rem;
    block-size: 0.9rem;
  }

  :global(.lang-menu) {
    min-inline-size: 12rem;
    max-block-size: var(--available-height);
    overflow: auto;
    margin: 0;
    padding: 0.35rem;
    border-radius: 0.8rem;
    border: 1px solid var(--color-ink-600);
    background: var(--color-ink-800);
    color: var(--color-ink-100);
    box-shadow: 0 1.5rem 3rem -1rem rgb(0 0 0 / 0.7);
    transition: opacity 0.15s;
  }

  :global(.lang-menu:is([data-starting-style], [data-ending-style])) {
    opacity: 0;
  }

  :global(.lang-item) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.5rem 0.7rem;
    border-radius: 0.5rem;
    text-decoration: none;
    outline: none;
  }

  :global(.lang-item[data-highlighted]) {
    background: var(--color-ink-700);
    color: #fff;
  }

  :global(.lang-item[aria-current="true"]) {
    font-weight: 700;
    color: #fff;
    box-shadow: inset 3px 0 0 var(--color-brand);
  }

  .tag {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--color-ink-400);
  }
</style>
