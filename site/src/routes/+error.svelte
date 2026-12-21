<script lang="ts">
  import { page } from "$app/state"
  import { DEFAULT_LOCALE, MESSAGES, isLocale } from "#lib/i18n/index.ts"
  import { localeHref } from "#lib/paths.ts"

  const locale = $derived(isLocale(page.params.lang) ? page.params.lang : DEFAULT_LOCALE)
  const m = $derived(MESSAGES[locale])
</script>

<svelte:head>
  <title>{m["notFound.title"]} – Scarlettrols</title>
  <meta name="robots" content="noindex" />
</svelte:head>

<main class="error">
  <p class="code" aria-hidden="true">{page.status}</p>
  <h1>{m["notFound.title"]}</h1>
  <p><a href={localeHref(locale, "home")}>{m["notFound.text"]}</a></p>
</main>

<style>
  .error {
    min-block-size: 100dvh;
    display: grid;
    place-content: center;
    text-align: center;
    padding: 2rem;
  }
  .code {
    font-family: var(--font-mono);
    font-size: 4rem;
    font-weight: 800;
    color: var(--color-brand-text);
    margin: 0;
  }
  a {
    color: #fff;
  }
</style>
